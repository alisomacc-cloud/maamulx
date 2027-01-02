import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import {

  Users, Search, BookOpen, Building2, UserCheck, CalendarDays,

  Plus, Pencil, Trash2, X, Loader2, ShieldCheck, AlertCircle,

  RefreshCw, GraduationCap, Filter, CheckCircle2, Link2

} from 'lucide-react';

import { supabase } from '../lib/supabase';

import { useApp } from '../contexts/appContext';


import { NetworkSensor } from '../components/common/NetworkSensor';



type Language = 'so' | 'en' | 'am';

type AnyRecord = Record<string, any>;

type Branch = { id: string; branch_name?: string; branch_code?: string; [key: string]: any };

type Teacher = AnyRecord & { id: string; user_id?: string | null; school_id?: string; school_branch_id?: string | null; status?: string };

type SchoolClass = AnyRecord & { id: string; class_name?: string; school_id?: string; school_branch_id?: string | null; status?: string };

type Subject = AnyRecord & { id: string; subject_name?: string; school_id?: string; school_branch_id?: string | null; status?: string };

type SchoolSettings = {
  academic_year: string | null;
  calendar_system: 'ethiopian' | 'gregorian' | string;
  calendar_type: 'ETH' | 'GRE' | string | null;
};

type Assignment = AnyRecord & {
  id: string;
  teacher_id: string;
  class_id: string;
  subject_id: string;
  school_id: string;
  school_branch_id: string;
  academic_year: string;
  is_acting_head?: boolean;
};



const translations: Record<Language, Record<string, string>> = {

  en: {

    title: 'Teacher Management', subtitle: 'Manage existing staff teachers and their assignments.', add: 'Create Assignment',

    totalTeachers: 'Existing Teachers', activeTeachers: 'Active Teachers', assignments: 'Assignments', classes: 'Classes',

    search: 'Search teachers, classes, subjects…', branch: 'Branch', allBranches: 'All branches', allStatuses: 'All statuses', active: 'Active', inactive: 'Inactive',

    teacher: 'Teacher', selectTeacher: 'Select an existing teacher', class: 'Class', selectClass: 'Select class', subject: 'Subject', selectSubject: 'Select subject',

    academicYear: 'Academic year', yearPlaceholder: 'e.g. 2026/2027', status: 'Status', actions: 'Actions', edit: 'Edit assignment',

    create: 'Save assignment', update: 'Update assignment', cancel: 'Cancel', loading: 'Loading school data…', saving: 'Saving…',

    noTeachers: 'No existing teachers found', noAssignments: 'No assignments yet', noAssignmentsHint: 'Create an assignment for a teacher already registered on All Staffs.',

    noClasses: 'No active classes are available for this branch.', noSubjects: 'No active subjects found for this school.',

    teacherRequired: 'Please select an existing teacher.', classRequired: 'Please select a class.', subjectRequired: 'Please select a subject.', yearRequired: 'Please enter the academic year.',

    successCreate: 'Assignment created successfully.', successUpdate: 'Assignment updated successfully.', successDelete: 'Assignment removed successfully.',

    duplicate: 'This teacher is already assigned to this class and subject for that academic year.', deleteTitle: 'Remove assignment?', deleteHint: 'This removes only the assignment. The teacher record on All Staffs will remain.', confirmDelete: 'Remove assignment',

    accessDenied: 'Access restricted', accessDeniedHint: 'Only school owners and managers can use Teacher Assignments.',

    missingScope: 'School or branch scope could not be identified. Please sign in again or contact your school administrator.',

    errorLoad: 'Could not load teacher assignment data.', errorSave: 'Could not save assignment.', errorDelete: 'Could not remove assignment.',

    retry: 'Retry', refresh: 'Refresh', all: 'All', noResults: 'No results match your filters.',

    name: 'Teacher name', employeeNo: 'Employee no.', specialization: 'Specialization', assignedTo: 'Assigned class / subject', created: 'Created',

    assignmentInfo: 'Assignment details', assignmentNote: 'Teachers are managed from All Staffs. This page only links existing teachers to classes and subjects.',

    chooseBranch: 'Choose branch', ownerScope: 'School-wide view', managerScope: 'Your assigned branch only',

    unassigned: 'Not assigned', lessons: 'Teaching assignments', close: 'Close', loadFailed: 'Some data could not be loaded. Check the database tables and permissions.',
// en
selectClassesHint: 'Tick the checkbox beside each class. Select up to 3 classes.',
selectActingHeadClass: 'Choose a class for Acting Class Head',
actingHeadClassLabel: 'Acting Class Head class',
noActingHead: 'No Acting Class Head',
maxThreeClasses: 'You can select a maximum of 3 classes.',
sameSubjectHint: 'The selected subject will be assigned to every selected class.',
actingHead: 'Acting Class Head',
actingHeadHint: 'Mark this teacher as Acting Class Head for this class.',
  },

  so: {

    title: 'Maamulida Macallimiinta', subtitle: 'Macallimiinta hore kuugu diiwaangashan ku xidh fasallo iyo maaddooyin.', add: 'Samee Qoondeyn',

    totalTeachers: 'Macallimiinta Jira', activeTeachers: 'Macallimiinta Shaqeeya', assignments: 'Qoondeynaha', classes: 'Fasallada',

    search: 'Raadi macallin, fasal ama maaddo…', branch: 'Laanta', allBranches: 'Dhammaan laamaha', allStatuses: 'Dhammaan xaaladaha', active: 'Shaqeynaya', inactive: 'Aan shaqaynayn',

    teacher: 'Macallin', selectTeacher: 'Dooro macallin hore loo diiwaangeliyey', class: 'Fasal', selectClass: 'Dooro fasal', subject: 'Maaddo', selectSubject: 'Dooro maaddo',

    academicYear: 'Sannad-dugsiyeed', yearPlaceholder: 'tusaale 2026/2027', status: 'Xaalad', actions: 'Ficillo', edit: 'Wax ka beddel qoondeynta',

    create: 'Keydi qoondeynta', update: 'Cusboonaysii qoondeynta', cancel: 'Jooji', loading: 'Xogta dugsiga ayaa la soo gelinayaa…', saving: 'Waa la keydinayaa…',

    noTeachers: 'Lama helin macallimiin hore loo diiwaangeliyey', noAssignments: 'Weli qoondeyn ma jirto', noAssignmentsHint: 'Qoondee macallin hore uga diiwaangashan All Staffs.',

    noClasses: 'Laantan ma laha fasallo shaqeynaya.', noSubjects: 'Dugsigan lagama helin maaddooyin shaqeynaya.',

    teacherRequired: 'Fadlan dooro macallin hore u jira.', classRequired: 'Fadlan dooro fasal.', subjectRequired: 'Fadlan dooro maaddo.', yearRequired: 'Fadlan geli sannad-dugsiyeedka.',

    successCreate: 'Qoondeynta si guul leh ayaa loo sameeyey.', successUpdate: 'Qoondeynta waa la cusboonaysiiyey.', successDelete: 'Qoondeynta waa la saaray.',

    duplicate: 'Macallinkan horay ayaa loogu qoondeeyey fasalkan iyo maaddadan sannad-dugsiyeedkan.', deleteTitle: 'Ma saareysaa qoondeyntan?', deleteHint: 'Qoondeynta oo keliya ayaa la saaraya. Diiwaanka macallinka ee All Staffs wuu sii jirayaa.', confirmDelete: 'Ka saar qoondeynta',

    accessDenied: 'Gelitaanka waa xaddidan yahay', accessDeniedHint: 'Kaliya School Owner iyo Manager ayaa isticmaali kara boggan.',

    missingScope: 'School ama branch lagama aqoonsan akoonkaaga. Dib u gal ama la xiriir maamulka dugsiga.',

    errorLoad: 'Lama soo gelin karin xogta qoondeynta.', errorSave: 'Qoondeynta lama keydin karin.', errorDelete: 'Qoondeynta lama saari karin.',

    retry: 'Mar kale isku day', refresh: 'Cusboonaysii', all: 'Dhammaan', noResults: 'Wax xog ah kuma waafaqin raadintaada.',

    name: 'Magaca macallinka', employeeNo: 'Lambarka shaqaalaha', specialization: 'Takhasus', assignedTo: 'Fasal / Maaddo', created: 'La sameeyey',

    assignmentInfo: 'Faahfaahinta qoondeynta', assignmentNote: 'Macallimiinta waxaa laga maamulaa All Staffs. Boggan wuxuu keliya ku xiraa macallimiinta jira fasallo iyo maaddooyin.',

    chooseBranch: 'Dooro laan', ownerScope: 'Dhammaan laamaha dugsiga', managerScope: 'Kaliya laanta laguu xilsaaray',

    unassigned: 'Lama qoondeyn', lessons: 'Qoondeynta waxbaridda', close: 'Xir', loadFailed: 'Qaar ka mid ah xogta lama soo gelin. Hubi tables-ka iyo permissions-ka database-ka.',
// so
selectClassesHint: 'Calaamadee sanduuqa fasalka aad rabto. Waxaad dooran kartaa ilaa 3 fasal.',
selectActingHeadClass: 'Dooro fasalka uu ka noqonayo ku-simaha madaxa',
actingHeadClassLabel: 'Fasalka Ku-simaha Madaxa',
noActingHead: 'Ha dooran ku-sime madaxeed',
maxThreeClasses: 'Waxaad dooran kartaa ugu badnaan 3 fasal.',
sameSubjectHint: 'Maaddada aad doorato waxaa loo qoondeynayaa dhammaan fasallada aad dooratay.',
actingHead: 'Ku-simaha Madaxa Fasalka',
actingHeadHint: 'Macallinkan u calaamadee ku-simaha madaxa fasalkan.',
  },

  am: {

    title: 'አስተማሪ አስተዳዳሪ', subtitle: 'ነባር የሰራተኛ መምህራንን እና ስራቸውን ያስተዳድሩ።', add: 'ምደባ ፍጠር',

    totalTeachers: 'ያሉ መምህራን', activeTeachers: 'ንቁ መምህራን', assignments: 'ምደባዎች', classes: 'ክፍሎች',

    search: 'መምህር፣ ክፍል ወይም ትምህርት ፈልግ…', branch: 'ቅርንጫፍ', allBranches: 'ሁሉም ቅርንጫፎች', allStatuses: 'ሁሉም ሁኔታዎች', active: 'ንቁ', inactive: 'ንቁ ያልሆነ',

    teacher: 'መምህር', selectTeacher: 'አስቀድሞ የተመዘገበ መምህር ይምረጡ', class: 'ክፍል', selectClass: 'ክፍል ይምረጡ', subject: 'ትምህርት', selectSubject: 'ትምህርት ይምረጡ',

    academicYear: 'የትምህርት ዘመን', yearPlaceholder: 'ለምሳሌ 2026/2027', status: 'ሁኔታ', actions: 'ተግባሮች', edit: 'ምደባ አስተካክል',

    create: 'ምደባ አስቀምጥ', update: 'ምደባ አዘምን', cancel: 'ሰርዝ', loading: 'የትምህርት ቤት መረጃ በመጫን ላይ…', saving: 'በማስቀመጥ ላይ…',

    noTeachers: 'አስቀድሞ የተመዘገቡ መምህራን አልተገኙም', noAssignments: 'ገና ምደባ የለም', noAssignmentsHint: 'በAll Staffs ውስጥ የተመዘገበ መምህር ይመድቡ።',

    noClasses: 'ለዚህ ቅርንጫፍ ንቁ ክፍሎች የሉም።', noSubjects: 'ለዚህ ትምህርት ቤት ንቁ ትምህርቶች አልተገኙም።',

    teacherRequired: 'እባክዎ ነባር መምህር ይምረጡ።', classRequired: 'እባክዎ ክፍል ይምረጡ።', subjectRequired: 'እባክዎ ትምህርት ይምረጡ።', yearRequired: 'እባክዎ የትምህርት ዘመን ያስገቡ።',

    successCreate: 'ምደባው በተሳካ ሁኔታ ተፈጥሯል።', successUpdate: 'ምደባው ተዘምኗል።', successDelete: 'ምደባው ተወግዷል።',

    duplicate: 'ይህ መምህር በዚህ የትምህርት ዘመን ለዚህ ክፍልና ትምህርት ተመድቦ አለ።', deleteTitle: 'ይህን ምደባ ያስወግዱ?', deleteHint: 'ምደባው ብቻ ይወገዳል፤ በAll Staffs ያለው የመምህሩ መዝገብ አይሰረዝም።', confirmDelete: 'ምደባ አስወግድ',

    accessDenied: 'መዳረሻ የተገደበ ነው', accessDeniedHint: 'የትምህርት ቤት ባለቤትና ማናጀር ብቻ ይህን ገጽ መጠቀም ይችላሉ።',

    missingScope: 'የትምህርት ቤት ወይም ቅርንጫፍ መረጃ አልተለየም። እንደገና ይግቡ ወይም አስተዳዳሪውን ያነጋግሩ።',

    errorLoad: 'የምደባ መረጃን መጫን አልተቻለም።', errorSave: 'ምደባውን ማስቀመጥ አልተቻለም።', errorDelete: 'ምደባውን ማስወገድ አልተቻለም።',

    retry: 'እንደገና ሞክር', refresh: 'አድስ', all: 'ሁሉም', noResults: 'ከፍለጋዎ ጋር የሚዛመድ መረጃ የለም።',

    name: 'የመምህር ስም', employeeNo: 'የሰራተኛ ቁጥር', specialization: 'ሙያ', assignedTo: 'ክፍል / ትምህርት', created: 'የተፈጠረበት',

    assignmentInfo: 'የምደባ ዝርዝር', assignmentNote: 'መምህራን በAll Staffs ይተዳደራሉ። ይህ ገጽ ነባር መምህራንን ከክፍሎችና ትምህርቶች ጋር ብቻ ያገናኛል።',

    chooseBranch: 'ቅርንጫፍ ይምረጡ', ownerScope: 'የትምህርት ቤቱ ሁሉም ቅርንጫፎች', managerScope: 'የተመደበልዎት ቅርንጫፍ ብቻ',

    unassigned: 'ያልተመደበ', lessons: 'የማስተማር ምደባዎች', close: 'ዝጋ', loadFailed: 'አንዳንድ መረጃ አልተጫነም። የዳታቤዝ ሰንጠረዦችንና ፈቃዶችን ያረጋግጡ።',
// am
selectClassesHint: 'የሚፈልጉትን ክፍል ሳጥን ይምረጡ። እስከ 3 ክፍሎች መምረጥ ይችላሉ።',
selectActingHeadClass: 'ተጠባባቂ ኃላፊ የሚሆንበትን ክፍል ይምረጡ',
actingHeadClassLabel: 'የተጠባባቂ ኃላፊ ክፍል',
noActingHead: 'ተጠባባቂ ኃላፊ አይምረጡ',
maxThreeClasses: 'ከፍተኛው 3 ክፍሎችን ብቻ መምረጥ ይችላሉ።',
sameSubjectHint: 'የመረጡት ትምህርት ለሁሉም የተመረጡ ክፍሎች ይመደባል።',
actingHead: 'የክፍል ተጠባባቂ ኃላፊ',
actingHeadHint: 'ይህን መምህር የዚህ ክፍል ተጠባባቂ ኃላፊ እንደሆነ ይምረጡ።',
  },

};





const TEACHER_ASSIGNMENTS_PROFILE_CACHE = 'maamulx_teacher_assignments_profile_v1';

const TEACHER_ASSIGNMENTS_DATA_CACHE_PREFIX = 'maamulx_teacher_assignments_data_v1';



type TeacherAssignmentsCache = {

  userId: string;

  schoolId: string;

  branchId: string;

  role: string;

  branches: Branch[];

  teachers: Teacher[];

  usersById: Record<string, AnyRecord>;

  classes: SchoolClass[];

  subjects: Subject[];

  assignments: Assignment[];

  schoolSettings: SchoolSettings | null;

  cachedAt: string;

};



const readLocalCache = <T,>(key: string): T | null => {

  try {

    const value = localStorage.getItem(key);

    return value ? (JSON.parse(value) as T) : null;

  } catch {

    return null;

  }

};



const writeLocalCache = (key: string, value: unknown) => {

  try {

    localStorage.setItem(key, JSON.stringify(value));

  } catch (error) {

    // Local storage can be disabled or full; online functionality should still work.

    console.warn('Teacher assignments cache could not be saved:', error);

  }

};



const teacherAssignmentsDataCacheKey = (userId: string, schoolId: string, branchId: string) =>

  `${TEACHER_ASSIGNMENTS_DATA_CACHE_PREFIX}:${userId}:${schoolId}:${branchId || 'all'}`;



const normalizeRole = (value: unknown) => String(value ?? '').trim().toLowerCase().replace(/[\_-]+/g, ' ').replace(/\s+/g, ' ');

const isActive = (value: unknown) => String(value ?? 'active').trim().toLowerCase() === 'active';

const teacherName = (teacher: Teacher, user?: AnyRecord) => {

  const source = { ...user, ...teacher };

  const joined = [source.first_name, source.second_name, source.last_name].filter(Boolean).join(' ').trim();

  return joined || source.full_name || source.name || source.email || source.employee_number || source.employee_id || 'Teacher';

};

const className = (item?: SchoolClass) => {

  if (!item) return '—';

  return [item.class_name || item.name || item.grade, item.section ? `Section ${item.section}` : ''].filter(Boolean).join(' · ') || 'Class';

};

const subjectName = (item?: Subject) => item?.subject_name || item?.name || item?.title || item?.subject_code || 'Subject';



export function Teachers() {

  const { darkMode, language } = useApp();

  const lang: Language = language === 'en' || language === 'am' ? language : 'so';

  const t = translations[lang];

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [pageError, setPageError] = useState('');

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [role, setRole] = useState('');

  const [schoolId, setSchoolId] = useState<string | null>(null);

  const [userBranchId, setUserBranchId] = useState<string | null>(null);

  const [branches, setBranches] = useState<Branch[]>([]);

  const [teachers, setTeachers] = useState<Teacher[]>([]);

  const [usersById, setUsersById] = useState<Record<string, AnyRecord>>({});

  const [classes, setClasses] = useState<SchoolClass[]>([]);

  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [assignments, setAssignments] = useState<Assignment[]>([]);

  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings | null>(null);

  const [selectedBranchId, setSelectedBranchId] = useState('');

  const [search, setSearch] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');

  const [activeTab, setActiveTab] = useState<'all' | 'assigned'>('all');

  const [modalOpen, setModalOpen] = useState(false);

  const [editing, setEditing] = useState<Assignment | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);

const [form, setForm] = useState({
  teacher_id: '',
  class_ids: [] as string[],
  subject_ids: [] as string[],
  academic_year: '',
  is_acting_head: false,
  acting_head_class_id: '',
});



  const dark = darkMode;

  const pageBackground = dark ? 'bg-[#0B0F19] text-white' : 'bg-slate-50 text-slate-900';

  const panel = dark

    ? 'teachers-surface border border-white/10 bg-[#151A24]/80 backdrop-blur-xl'

    : 'teachers-surface border border-slate-200 bg-white/80 backdrop-blur-xl';

  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/30 ${dark ? 'bg-[#0B1120] border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'}`;

  const muted = dark ? 'text-slate-400' : 'text-slate-500';

  const titleColor = dark ? 'text-slate-100' : 'text-slate-900';



  const loadPage = useCallback(async () => {

    setLoading(true);

    setPageError('');





    try {

      // Supabase persists its session in local storage when the client is configured

      // with persistSession: true. getSession() can read that persisted session offline.

      const { data: sessionData } = await supabase.auth.getSession();

      let authUser = sessionData?.session?.user ?? null;



      if (!authUser && typeof navigator !== 'undefined' && navigator.onLine) {

        const { data: userData, error: userError } = await supabase.auth.getUser();

        if (!userError) authUser = userData?.user ?? null;

      }



      const cachedProfile = readLocalCache<AnyRecord>(TEACHER_ASSIGNMENTS_PROFILE_CACHE);

      // Offline fallback is limited to the previously cached account identity/profile.

      // It does not store a password or create an authenticated Supabase session.

      if (!authUser && typeof navigator !== 'undefined' && !navigator.onLine && cachedProfile?.authUserId) {

        authUser = { id: cachedProfile.authUserId } as any;

      }

      if (!authUser) throw new Error('AUTH_REQUIRED');



      let mergedProfile: AnyRecord | null = null;

      try {

        if (typeof navigator === 'undefined' || navigator.onLine) {

          const [profileResult, userResult] = await Promise.all([

            supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),

            supabase.from('users').select('*').eq('id', authUser.id).maybeSingle(),

          ]);

          const profile = profileResult.data;

          const userRow = userResult.data;

          if (profile || userRow) {

            mergedProfile = { ...(userRow || {}), ...(profile || {}), id: authUser.id, authUserId: authUser.id };

            writeLocalCache(TEACHER_ASSIGNMENTS_PROFILE_CACHE, mergedProfile);

          } else if (profileResult.error || userResult.error) {

            mergedProfile = cachedProfile?.authUserId === authUser.id ? cachedProfile : null;

          }

        } else {

          mergedProfile = cachedProfile?.authUserId === authUser.id ? cachedProfile : null;

        }

      } catch (profileLookupError) {

        console.warn('Profile lookup unavailable; using matching cached profile when available.', profileLookupError);

        mergedProfile = cachedProfile?.authUserId === authUser.id ? cachedProfile : null;

      }



      if (!mergedProfile || (mergedProfile.authUserId && mergedProfile.authUserId !== authUser.id)) {

        throw new Error('PROFILE_LOOKUP_FAILED');

      }



      let roleValue = mergedProfile.role_name || mergedProfile.role || mergedProfile.role_key || mergedProfile.user_role || '';

      const roleId = mergedProfile.role_id;

      if (roleId && (typeof navigator === 'undefined' || navigator.onLine)) {

        try {

          const { data: roleRow } = await supabase.from('roles').select('*').eq('id', roleId).maybeSingle();

          roleValue = roleValue || roleRow?.name || roleRow?.role || roleRow?.title || '';

        } catch (roleLookupError) {

          console.warn('Role lookup unavailable; using cached role fields.', roleLookupError);

        }

      }

      if (roleValue) {

        mergedProfile = { ...mergedProfile, role_name: roleValue, authUserId: authUser.id };

        writeLocalCache(TEACHER_ASSIGNMENTS_PROFILE_CACHE, mergedProfile);

      }



      const normalized = normalizeRole(roleValue);

      const allowedRole = normalized === 'owner' || normalized === 'school owner'

        ? 'owner'

        : normalized === 'manager' || normalized === 'school manager'

          ? 'manager'

          : normalized;

      setRole(allowedRole);



      if (allowedRole !== 'owner' && allowedRole !== 'manager') {

        setSchoolId(null); setUserBranchId(null); setBranches([]); setTeachers([]); setUsersById({}); setClasses([]); setSubjects([]); setAssignments([]); setSchoolSettings(null);

        return;

      }



      const sId = mergedProfile.school_id || mergedProfile.business_school_id || null;

      const bId = mergedProfile.school_branch_id || mergedProfile.branch_id || null;

      if (!sId || (allowedRole === 'manager' && !bId)) {

        setSchoolId(null); setUserBranchId(bId || null);

        throw new Error('SCOPE_MISSING');

      }

      setSchoolId(sId);

      setUserBranchId(bId);



      const initialBranch = allowedRole === 'manager' ? bId : selectedBranchId;

      const activeBranchId = initialBranch || '';

      if (allowedRole === 'manager') setSelectedBranchId(bId);



      const cacheKey = teacherAssignmentsDataCacheKey(authUser.id, sId, activeBranchId);

      const applyCachedData = (cache: TeacherAssignmentsCache) => {

        setBranches(cache.branches || []);

        setTeachers(cache.teachers || []);

        setUsersById(cache.usersById || {});

        setClasses(cache.classes || []);

        setSubjects(cache.subjects || []);

        setAssignments(cache.assignments || []);

        setSchoolSettings(cache.schoolSettings || null);

        setRole(cache.role || allowedRole);

      };



      // If offline, use the last complete snapshot instead of attempting database reads.

      if (typeof navigator !== 'undefined' && !navigator.onLine) {

        const cachedData = readLocalCache<TeacherAssignmentsCache>(cacheKey);

        if (!cachedData || cachedData.userId !== authUser.id || cachedData.schoolId !== sId) {

          throw new Error('OFFLINE_CACHE_MISSING');

        }

        applyCachedData(cachedData);

        setNotice({ type: 'success', text: lang === 'so' ? 'Offline: xogtii ugu dambeysay ee la kaydiyey ayaa la isticmaalayaa.' : lang === 'am' ? 'ከመስመር ውጭ፦ የመጨረሻው የተቀመጠ መረጃ እየተጠቀመ ነው።' : 'Offline: showing the last saved data snapshot.' });

        return;

      }



      try {

        // Academic year and calendar are controlled centrally by School Settings.
        // Do not derive or convert the year here: store the exact canonical value
        // configured by the school (for example, Ethiopian year 2019).
        const { data: settingsData, error: settingsError } = await supabase
          .from('school_settings')
          .select('academic_year, calendar_system, calendar_type')
          .eq('school_id', sId)
          .maybeSingle();

        if (settingsError) throw settingsError;
        const settingsRow = settingsData as SchoolSettings | null;
        setSchoolSettings(settingsRow);

        let branchQuery = supabase.from('school_branches').select('*').eq('school_id', sId);

        if (allowedRole === 'manager') branchQuery = branchQuery.eq('id', bId);

        const { data: branchData, error: branchError } = await branchQuery.order('branch_name', { ascending: true });

        if (branchError) throw branchError;

        const branchRows = (branchData || []) as Branch[];

        setBranches(branchRows);



        let teacherQuery = supabase.from('teachers').select('*').eq('school_id', sId);

        if (allowedRole === 'manager') teacherQuery = teacherQuery.eq('school_branch_id', bId);

        else if (activeBranchId) teacherQuery = teacherQuery.eq('school_branch_id', activeBranchId);

        const { data: teacherData, error: teacherError } = await teacherQuery.order('created_at', { ascending: false });

        if (teacherError) throw teacherError;

        const teacherRows = (teacherData || []) as Teacher[];

        setTeachers(teacherRows);



        const userIds = Array.from(new Set(teacherRows.map((item) => item.user_id).filter(Boolean))) as string[];

        let linkedUsersMap: Record<string, AnyRecord> = {};

        if (userIds.length) {

          const { data: linkedUsers, error: linkedUsersError } = await supabase.from('users').select('*').in('id', userIds);

          if (linkedUsersError) console.warn('Could not load linked teacher user details:', linkedUsersError.message);

          (linkedUsers || []).forEach((item: AnyRecord) => { linkedUsersMap[item.id] = item; });

        }

        setUsersById(linkedUsersMap);



        let classQuery = supabase.from('classes').select('*').eq('school_id', sId);

        if (allowedRole === 'manager') classQuery = classQuery.eq('school_branch_id', bId);

        else if (activeBranchId) classQuery = classQuery.eq('school_branch_id', activeBranchId);

        const { data: classData, error: classError } = await classQuery.order('class_name', { ascending: true });

        if (classError) throw classError;

        const classRows = ((classData || []) as SchoolClass[]).filter((item) => item.status == null || isActive(item.status));

        setClasses(classRows);



        const { data: subjectData, error: subjectError } = await supabase.from('subjects').select('*').eq('school_id', sId).order('subject_name', { ascending: true });

        if (subjectError) throw subjectError;

        let subjectRows = ((subjectData || []) as Subject[]).filter((item) => item.status == null || isActive(item.status));

        if (activeBranchId && subjectRows.some((item) => item.school_branch_id)) {

          subjectRows = subjectRows.filter((item) => !item.school_branch_id || item.school_branch_id === activeBranchId);

        }

        setSubjects(subjectRows);



        let assignmentQuery = supabase.from('teacher_assignments').select('*').eq('school_id', sId);

        if (allowedRole === 'manager') assignmentQuery = assignmentQuery.eq('school_branch_id', bId);

        else if (activeBranchId) assignmentQuery = assignmentQuery.eq('school_branch_id', activeBranchId);

        const { data: assignmentData, error: assignmentError } = await assignmentQuery.order('created_at', { ascending: false });

        if (assignmentError) throw assignmentError;

        const assignmentRows = (assignmentData || []) as Assignment[];

        setAssignments(assignmentRows);



        const snapshot: TeacherAssignmentsCache = {

          userId: authUser.id, schoolId: sId, branchId: activeBranchId, role: allowedRole,

          branches: branchRows, teachers: teacherRows, usersById: linkedUsersMap,

          classes: classRows, subjects: subjectRows, assignments: assignmentRows, schoolSettings: settingsRow, cachedAt: new Date().toISOString(),

        };

        writeLocalCache(cacheKey, snapshot);

        setNotice((current) => current?.text.startsWith('Offline:') || current?.text.startsWith('Server unavailable:') ? null : current);

      } catch (dataLoadError) {

        console.error('Online teacher assignments data load failed; checking local cache.', dataLoadError);

        const cachedData = readLocalCache<TeacherAssignmentsCache>(cacheKey);

        if (!cachedData || cachedData.userId !== authUser.id || cachedData.schoolId !== sId) throw dataLoadError;

        applyCachedData(cachedData);

        setNotice({ type: 'success', text: lang === 'so' ? 'Xiriirka server-ka wuu maqanyahay; xogtii ugu dambeysay ee la kaydiyey ayaa la isticmaalayaa.' : lang === 'am' ? 'የአገልጋይ ግንኙነት የለም፤ የተቀመጠው መረጃ እየተጠቀመ ነው።' : 'Server unavailable: showing the last saved data snapshot.' });

      }

    } catch (error: any) {

      console.error('Teacher assignments load error:', error);

      if (error?.message === 'AUTH_REQUIRED') setPageError(t.accessDeniedHint);

      else if (error?.message === 'SCOPE_MISSING') setPageError(t.missingScope);

      else if (error?.message === 'PROFILE_LOOKUP_FAILED') setPageError(t.missingScope);

      else if (error?.message === 'OFFLINE_CACHE_MISSING') setPageError(lang === 'so' ? 'Offline ayaad tahay, xog horay loo kaydiyeyna lama helin. Ku xidh internet-ka hal mar si xogta loo kaydiyo.' : lang === 'am' ? 'ከመስመር ውጭ ነዎት፤ የተቀመጠ መረጃ አልተገኘም። መረጃውን ለማስቀመጥ አንድ ጊዜ ኢንተርኔት ያገናኙ።' : 'You are offline and no saved data is available yet. Connect once to save this page data.');

      else setPageError(t.errorLoad);

    } finally {

      setLoading(false);

    }

  // selectedBranchId is intentionally included so Owner can switch branch scope.

  }, [selectedBranchId, t.accessDeniedHint, t.errorLoad, t.missingScope, lang]);



  useEffect(() => { void loadPage(); }, [loadPage]);



  const isAllowed = role === 'owner' || role === 'manager';

  const visibleTeachers = useMemo(() => teachers.filter((teacher) => {

    const name = teacherName(teacher, teacher.user_id ? usersById[teacher.user_id] : undefined).toLowerCase();

    const searchText = `${name} ${teacher.employee_number || ''} ${teacher.employee_id || ''} ${teacher.specialization || ''} ${teacher.qualification || ''}`.toLowerCase();

    const statusMatches = statusFilter === 'all' || (statusFilter === 'active' ? isActive(teacher.status) : !isActive(teacher.status));

    return searchText.includes(search.trim().toLowerCase()) && statusMatches;

  }), [teachers, usersById, search, statusFilter]);

  const activeTeacherCount = teachers.filter((teacher) => isActive(teacher.status)).length;

  const activeAssignmentCount = assignments.length;

  const classIds = new Set(assignments.map((item) => item.class_id));

  const teacherById = useMemo(() => Object.fromEntries(teachers.map((item) => [item.id, item])), [teachers]);

  const classById = useMemo(() => Object.fromEntries(classes.map((item) => [item.id, item])), [classes]);

  const subjectById = useMemo(() => Object.fromEntries(subjects.map((item) => [item.id, item])), [subjects]);

  const branchById = useMemo(() => Object.fromEntries(branches.map((item) => [item.id, item])), [branches]);



const resetForm = () => {
  setEditing(null);
  setForm({
    teacher_id: '',
    class_ids: [],
    subject_ids: [],
    academic_year: schoolSettings?.academic_year || '',
    is_acting_head: false,
    acting_head_class_id: '',
  });
};

 const openCreate = () => {
  resetForm();
  setModalOpen(true);
};


const openEdit = (assignment: Assignment) => {
  setEditing(assignment);
  setForm({
    teacher_id: assignment.teacher_id,
    class_ids: [assignment.class_id],
    subject_ids: [assignment.subject_id],
    academic_year: schoolSettings?.academic_year || assignment.academic_year || '',
    is_acting_head: assignment.is_acting_head === true,
    acting_head_class_id: assignment.is_acting_head === true ? assignment.class_id : '',
  });
  setModalOpen(true);
};



  // Keep dialogs fixed to the viewport, independent of transformed/overflow parents.
  useEffect(() => {
    if (!modalOpen && !deleteTarget) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [modalOpen, deleteTarget]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving || !schoolId || !isAllowed) return;
    if (!form.teacher_id) return setNotice({ type: 'error', text: t.teacherRequired });
    if (!form.class_ids.length && !form.acting_head_class_id) return setNotice({ type: 'error', text: t.classRequired });
    if (form.class_ids.length > 3) return setNotice({ type: 'error', text: t.maxThreeClasses });
    if (!form.subject_ids.length) return setNotice({ type: 'error', text: t.subjectRequired });
    const currentAcademicYear = String(schoolSettings?.academic_year || '').trim();
    if (!currentAcademicYear) return setNotice({ type: 'error', text: t.yearRequired });
    const assignmentClassIds = [...new Set([...form.class_ids, ...(form.acting_head_class_id ? [form.acting_head_class_id] : [])])];
    if (assignmentClassIds.length > 3) {
      setNotice({ type: 'error', text: t.maxThreeClasses });
      return;
    }
    if (editing && form.acting_head_class_id && form.acting_head_class_id !== editing.class_id) {
      setNotice({ type: 'error', text: lang === 'so' ? 'Marka qoondeyn hore la sixayo, Acting Class Head waxaa loo dooran karaa fasalka qoondeyntan.' : 'When editing an assignment, Acting Class Head can only be set for this assignment class.' });
      return;
    }

    const selectedTeacher = teacherById[form.teacher_id] as Teacher | undefined;
    const selectedClasses = assignmentClassIds.map((id) => classById[id] as SchoolClass | undefined);
    const selectedSubjects = form.subject_ids.map((id) => subjectById[id] as Subject | undefined);
    if (!selectedTeacher || selectedClasses.some((item) => !item) || selectedSubjects.some((item) => !item) || !isActive(selectedTeacher.status)) {
      setNotice({ type: 'error', text: t.errorSave });
      return;
    }
    const validClasses = selectedClasses as SchoolClass[];
    const targetBranchIds = [...new Set(validClasses.map((item) => item.school_branch_id || selectedTeacher.school_branch_id || (role === 'manager' ? userBranchId : selectedBranchId)))];
    if (targetBranchIds.some((id) => !id || (role === 'manager' && id !== userBranchId)) || targetBranchIds.length !== 1) {
      setNotice({ type: 'error', text: t.missingScope });
      return;
    }
    const targetBranchId = targetBranchIds[0];
    if (!targetBranchId) {
      setNotice({ type: 'error', text: t.missingScope });
      return;
    }
    if (selectedTeacher.school_id !== schoolId || (selectedSubjects as Subject[]).some((item) => item.school_id !== schoolId) || validClasses.some((item) => item.school_id !== schoolId)) {
      setNotice({ type: 'error', text: t.errorSave });
      return;
    }
    if (selectedTeacher.school_branch_id !== targetBranchId || (selectedSubjects as Subject[]).some((item) => item.school_branch_id && item.school_branch_id !== targetBranchId) || validClasses.some((item) => item.school_branch_id && item.school_branch_id !== targetBranchId)) {
      setNotice({ type: 'error', text: t.errorSave });
      return;
    }

    setSaving(true);
    setNotice(null);
    try {
      // Create one assignment row for each selected class and subject pair.
      // Keep the Acting Class Head flag on only one subject row per class.
      const rows = validClasses.flatMap((selectedClass) =>
        (selectedSubjects as Subject[]).map((selectedSubject, subjectIndex) => ({
          school_id: schoolId,
          school_branch_id: targetBranchId,
          teacher_id: form.teacher_id,
          class_id: selectedClass.id,
          subject_id: selectedSubject.id,
          academic_year: currentAcademicYear,
          is_acting_head: selectedClass.id === form.acting_head_class_id && subjectIndex === 0,
        }))
      );

      // Validate all pairs before writing any assignment rows.
      for (const row of rows) {
        let duplicateQuery = supabase.from('teacher_assignments').select('id')
          .eq('school_id', schoolId)
          .eq('school_branch_id', targetBranchId)
          .eq('teacher_id', form.teacher_id)
          .eq('class_id', row.class_id)
          .eq('subject_id', row.subject_id)
          .eq('academic_year', currentAcademicYear);
        if (editing) duplicateQuery = duplicateQuery.neq('id', editing.id);
        const { data: duplicate, error: duplicateError } = await duplicateQuery.limit(1).maybeSingle();
        if (duplicateError) throw duplicateError;
        if (duplicate) throw new Error('DUPLICATE_ASSIGNMENT');
      }

      if (editing) {
        const { error: updateError } = await supabase.from('teacher_assignments').update(rows[0])
          .eq('id', editing.id).eq('school_id', schoolId).eq('school_branch_id', targetBranchId);
        if (updateError) throw updateError;
        if (rows.length > 1) {
          const { error: insertError } = await supabase.from('teacher_assignments').insert(rows.slice(1));
          if (insertError) throw insertError;
        }
        setNotice({ type: 'success', text: t.successUpdate });
      } else {
        const { error } = await supabase.from('teacher_assignments').insert(rows);
        if (error) throw error;
        setNotice({ type: 'success', text: t.successCreate });
      }
      setModalOpen(false);
      resetForm();
      await loadPage();
    } catch (error: any) {
  console.error('Teacher assignment save error:', error);

  const constraint = String(error?.message || '');

  if (
    error?.code === '23505' &&
    constraint.includes('teacher_assignments_one_head_per_teacher_year')
  ) {
    setNotice({
      type: 'error',
      text: lang === 'so'
        ? 'Macallinkan wuxuu hore Acting Class Head uga yahay fasal kale sannad-dugsiyeedkan.'
        : lang === 'am'
          ? 'ይህ መምህር በዚህ የትምህርት ዘመን የሌላ ክፍል ተጠባባቂ ኃላፊ ነው።'
          : 'This teacher is already Acting Class Head of another class for this academic year.',
    });
  } else if (
    error?.code === '23505' &&
    constraint.includes('teacher_assignments_one_head_per_class_year')
  ) {
    setNotice({
      type: 'error',
      text: lang === 'so'
        ? 'Fasalkan wuxuu hore u leeyahay Acting Class Head sannad-dugsiyeedkan.'
        : lang === 'am'
          ? 'ይህ ክፍል በዚህ የትምህርት ዘመን ተጠባባቂ ኃላፊ አለው።'
          : 'This class already has an Acting Class Head for this academic year.',
    });
  } else {
    setNotice({
      type: 'error',
      text: error?.code === '23505'
        ? t.duplicate
        : `${t.errorSave}${error?.message ? ` (${error.message})` : ''}`,
    });
  }
} finally {
  setSaving(false);
}

  };



  const handleDelete = async () => {

    if (!deleteTarget || !schoolId || !isAllowed) return;

    if (role === 'manager' && deleteTarget.school_branch_id !== userBranchId) {

      setNotice({ type: 'error', text: t.missingScope }); setDeleteTarget(null); return;

    }

    try {

      const { error } = await supabase.from('teacher_assignments').delete().eq('id', deleteTarget.id).eq('school_id', schoolId);

      if (error) throw error;

      setDeleteTarget(null);

      setNotice({ type: 'success', text: t.successDelete });

      await loadPage();

    } catch (error: any) {

      console.error('Teacher assignment delete error:', error);

      setNotice({ type: 'error', text: `${t.errorDelete}${error?.message ? ` (${error.message})` : ''}` });

    }

  };



  const scopedAssignments = assignments.filter((item) => {

    const teacher = teacherById[item.teacher_id];

    const cls = classById[item.class_id];

    const subject = subjectById[item.subject_id];

    const display = `${teacher ? teacherName(teacher, teacher.user_id ? usersById[teacher.user_id] : undefined) : ''} ${cls ? className(cls) : ''} ${subject ? subjectName(subject) : ''} ${item.academic_year || ''}`.toLowerCase();

    return display.includes(search.trim().toLowerCase()) && (statusFilter === 'all' || (statusFilter === 'active' ? isActive(teacher?.status) : !isActive(teacher?.status)));

  });



  const statCards = [

    { label: t.totalTeachers, value: teachers.length, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },

    { label: t.activeTeachers, value: activeTeacherCount, icon: UserCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },

    { label: t.assignments, value: activeAssignmentCount, icon: Link2, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },

    { label: t.classes, value: classIds.size, icon: GraduationCap, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },

  ];




  if (loading) {
    const skeletonCard = dark
      ? 'border-white/10 bg-[#151A24]/80'
      : 'border-slate-200 bg-white/80';

    const skeletonLine = dark
      ? 'bg-slate-700/70'
      : 'bg-slate-200';

    const skeletonSoft = dark
      ? 'bg-slate-800/70'
      : 'bg-slate-100';

    return (
      <div
        className={`teachers-ui relative min-h-screen overflow-x-hidden p-1.5 sm:p-2 md:p-3 font-sans ${
          dark
            ? 'bg-[#0B1120] text-[#F8FAFC]'
            : 'bg-[#F8FAFC] text-[#0F172A]'
        }`}
      >
        <NetworkSensor />

        <div className={`w-full mt-0 p-3 sm:p-4 lg:p-5 rounded-3xl border shadow-sm relative overflow-hidden ${
          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
        }`}>
    <div className="relative z-10 w-full space-y-4 sm:space-y-5">
            {/* Header skeleton */}
            <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <div
                  className={`mb-3 h-6 w-48 animate-pulse rounded-full ${skeletonLine}`}
                />

                <div className="flex items-center gap-3">
                  <div
                    className={`h-14 w-14 shrink-0 animate-pulse rounded-2xl ${skeletonLine}`}
                  />

                  <div className="flex-1 space-y-2">
                    <div
                      className={`h-7 w-64 max-w-full animate-pulse rounded-lg ${skeletonLine}`}
                    />
                    <div
                      className={`h-4 w-80 max-w-full animate-pulse rounded-md ${skeletonSoft}`}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div
                  className={`h-11 w-full animate-pulse rounded-xl sm:w-40 ${skeletonLine}`}
                />
                <div
                  className={`h-11 w-full animate-pulse rounded-xl sm:w-32 ${skeletonLine}`}
                />
                <div
                  className={`h-11 w-full animate-pulse rounded-xl sm:w-44 ${skeletonLine}`}
                />
              </div>
            </header>

            {/* Statistics cards skeleton */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className={`relative overflow-hidden rounded-2xl border p-5 ${skeletonCard}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div
                        className={`h-3 w-28 animate-pulse rounded ${skeletonSoft}`}
                      />
                      <div
                        className={`h-9 w-16 animate-pulse rounded-lg ${skeletonLine}`}
                      />
                    </div>

                    <div
                      className={`h-12 w-12 animate-pulse rounded-2xl ${skeletonLine}`}
                    />
                  </div>
                </div>
              ))}
            </section>

            {/* Tabs and filters skeleton */}
            <section className={`rounded-2xl border p-3 sm:p-4 ${skeletonCard}`}>
              <div className="grid grid-cols-2 gap-2">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div
                    key={index}
                    className={`h-12 animate-pulse rounded-xl ${skeletonLine}`}
                  />
                ))}
              </div>

              <div className="mt-4 flex flex-col gap-3 lg:flex-row">
                <div
                  className={`h-11 flex-1 animate-pulse rounded-xl ${skeletonLine}`}
                />
                <div
                  className={`h-11 w-full animate-pulse rounded-xl sm:w-52 ${skeletonLine}`}
                />
              </div>

              <div
                className={`mt-4 h-3 w-72 max-w-full animate-pulse rounded ${skeletonSoft}`}
              />
            </section>

            {/* Teachers table skeleton */}
            <section className={`overflow-hidden rounded-2xl border ${skeletonCard}`}>
              <div
                className={`flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-center sm:justify-between ${
                  dark ? 'border-white/10' : 'border-slate-200'
                }`}
              >
                <div className="space-y-2">
                  <div
                    className={`h-5 w-44 animate-pulse rounded-md ${skeletonLine}`}
                  />
                  <div
                    className={`h-3 w-64 max-w-full animate-pulse rounded ${skeletonSoft}`}
                  />
                </div>

                <div
                  className={`h-9 w-28 animate-pulse rounded-xl ${skeletonLine}`}
                />
              </div>

              {/* Desktop table header */}
              <div
                className={`hidden grid-cols-6 gap-4 border-b px-5 py-4 md:grid ${
                  dark
                    ? 'border-white/10 bg-slate-900/40'
                    : 'border-slate-200 bg-slate-50/80'
                }`}
              >
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className={`h-3 animate-pulse rounded ${skeletonLine}`}
                  />
                ))}
              </div>

              {/* Table rows */}
              <div className="divide-y divide-slate-500/10">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-3 px-5 py-4 md:grid md:grid-cols-6 md:items-center md:gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-10 w-10 shrink-0 animate-pulse rounded-xl ${skeletonLine}`}
                      />

                      <div className="min-w-0 flex-1 space-y-2">
                        <div
                          className={`h-4 w-32 max-w-full animate-pulse rounded ${skeletonLine}`}
                        />
                        <div
                          className={`h-3 w-24 max-w-full animate-pulse rounded ${skeletonSoft}`}
                        />
                      </div>
                    </div>

                    {Array.from({ length: 3 }).map((_, cellIndex) => (
                      <div
                        key={cellIndex}
                        className={`h-4 w-28 max-w-full animate-pulse rounded ${skeletonSoft}`}
                      />
                    ))}

                    <div className="flex items-center gap-2 md:justify-end">
                      {Array.from({ length: 3 }).map((_, actionIndex) => (
                        <div
                          key={actionIndex}
                          className={`h-8 w-8 animate-pulse rounded-lg ${skeletonLine}`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (!isAllowed) {

    return <div className={`min-h-screen p-6 flex items-center justify-center ${pageBackground}`}>

      <div className={`max-w-md w-full rounded-3xl border p-8 text-center ${panel}`}>

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400"><ShieldCheck size={28} /></div>

        <h1 className="text-xl font-black">{t.accessDenied}</h1><p className={`mt-2 text-sm ${muted}`}>{t.accessDeniedHint}</p>

      </div>

    </div>;

  }



  return <div className={`teachers-ui relative min-h-screen overflow-x-hidden p-1.5 sm:p-2 md:p-3 font-sans transition-colors duration-300 ${dark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'}`}>

    <NetworkSensor />

    <style>{`

      .teachers-ui .teachers-surface { transition: box-shadow 220ms ease, border-color 220ms ease, transform 220ms ease; }

      .teachers-ui .teachers-surface { box-shadow: ${dark ? '0 0 0 1px rgba(59,130,246,.05), 0 0 28px rgba(37,99,235,.13), 0 18px 45px rgba(0,0,0,.28)' : '0 14px 36px rgba(15,23,42,.09), 0 3px 10px rgba(15,23,42,.05)'}; }

      .teachers-ui button { transition: box-shadow 220ms ease, border-color 220ms ease, transform 220ms ease; }

      .teachers-ui select option { background: ${dark ? '#111827' : '#ffffff'}; color: ${dark ? '#f8fafc' : '#0f172a'}; }

    `}</style>

    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">

      {dark && <>

        <div className="absolute animate-pulse rounded-full blur-[24px]" style={{ bottom: '-720px', left: '-150px', width: '750px', height: '750px', background: 'radial-gradient(circle at 50% 50%, rgba(191,219,254,1) 0%, rgba(59,130,246,.95) 25%, rgba(29,78,216,.5) 50%, rgba(11,17,32,0) 75%)', boxShadow: 'inset -15px 15px 50px rgba(255,255,255,.8), 0 0 80px rgba(59,130,246,.6)' }} />

        <div className="absolute right-[-100px] top-[20%] h-[400px] w-[400px] rounded-full opacity-40 blur-[40px]" style={{ background: 'radial-gradient(circle, rgba(59,130,246,.8) 0%, rgba(139,92,246,.2) 60%, transparent 100%)', boxShadow: '0 0 100px rgba(59,130,246,.4)' }} />

      </>}

      {!dark && <>

        <div className="absolute -left-[100px] top-[15%] h-[260px] w-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />

        <div className="absolute -right-[80px] top-[18%] h-[220px] w-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />

      </>}

      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59,130,246,${dark ? '.22' : '.08'}), transparent)` }} />

      <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(${dark ? 'rgba(255,255,255,.07)' : 'rgba(15,23,42,.035)'} 1.4px, transparent 1.4px)`, backgroundSize: '28px 28px' }} />

      <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none"><defs><linearGradient id="teacherWaveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" /><stop offset="35%" stopColor="#60A5FA" stopOpacity="1" /><stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" /><stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" /></linearGradient><filter id="teacherWaveGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={dark ? '6' : '2'} result="blur" /><feComposite in="SourceGraphic" in2="blur" operator="over" /></filter></defs><g filter="url(#teacherWaveGlow)" style={{ stroke: 'url(#teacherWaveRibbonGrad)', strokeWidth: dark ? '2px' : '1.2px', fill: 'none', opacity: dark ? .95 : .65 }}><path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" /><path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity=".7" /><path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity=".4" /></g></svg>

    </div>

     <div className={`mt-0 p-3 sm:p-4 lg:p-5 rounded-3xl border shadow-sm relative overflow-hidden ${
          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
        }`}>
    <div className="relative z-10 mx-auto w-full max-w-none space-y-4 sm:space-y-5">

      <header className=" flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div className="flex flex-col gap-1.5">

          
          <h1 className={` flex items-center gap-3 text-2xl font-black tracking-tight sm:text-3xl ${titleColor}`}>
            <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
        dark
          ? "border-blue-400/20 bg-blue-500/10"
          : "border-blue-100 bg-blue-50"
      }`}
    ><BookOpen className="h-6 w-6 text-blue-500" />
    </div>{t.title}</h1>

          <p className={`mt-2 max-w-2xl text-sm ${muted}`}>{t.subtitle}</p>
          <div className={`mt-2 inline-flex flex-wrap items-center gap-2 text-xs ${muted}`}>
            <CalendarDays size={14} className="text-blue-500" />
            <span>{lang === 'so' ? 'Sannad-dugsiyeedka hadda:' : lang === 'am' ? 'የአሁኑ የትምህርት ዘመን:' : 'Current academic year:'}</span>
            <strong className={titleColor}>{schoolSettings?.academic_year || '—'}</strong>
            <span className="rounded-md bg-blue-500/10 px-2 py-0.5 font-bold text-blue-500">{String(schoolSettings?.calendar_type || (schoolSettings?.calendar_system === 'ethiopian' ? 'ETH' : schoolSettings?.calendar_system === 'gregorian' ? 'GRE' : '')).toUpperCase() || '—'}</span>
          </div>

        </div>

        <div className="flex flex-col gap-2 sm:flex-row">

          {role === 'owner' && <label className="relative min-w-[190px]">

            <Building2 size={16} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />

            <select value={selectedBranchId} onChange={(e) => setSelectedBranchId(e.target.value)} className={`${inputClass} pl-9 pr-9`} aria-label={t.branch}>

              <option value="">{t.allBranches}</option>{branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.branch_name || branch.branch_code || branch.id}</option>)}

            </select>

          </label>}

          <button onClick={() => void loadPage()} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:border-blue-500 ${dark ? 'border-slate-700 bg-slate-900/70 hover:bg-slate-800' : 'border-slate-200 bg-white hover:bg-blue-50'}`}><RefreshCw size={16} /> {t.refresh}</button>

          <button onClick={openCreate} disabled={!schoolSettings?.academic_year || !teachers.some((teacher) => isActive(teacher.status)) || classes.length === 0 || subjects.length === 0} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"><Plus size={17} /> {t.add}</button>

        </div>

      </header>



      {notice && <div role="status" className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${notice.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500' : 'border-rose-500/30 bg-rose-500/10 text-rose-500'}`}>

        {notice.type === 'success' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}<span className="flex-1">{notice.text}</span><button onClick={() => setNotice(null)} aria-label={t.close}><X size={16} /></button>

      </div>}



      {pageError && <div className="flex flex-col gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 sm:flex-row sm:items-center"><div className="flex flex-1 items-start gap-3 text-rose-500"><AlertCircle size={20} className="mt-0.5 shrink-0" /><div><p className="font-bold">{t.errorLoad}</p><p className="mt-1 text-sm">{pageError}</p><p className="mt-1 text-xs opacity-80">{t.loadFailed}</p></div></div><button onClick={() => void loadPage()} className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-600/40 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-600/10"><RefreshCw size={15} />{t.retry}</button></div>}

      {!loading && !pageError && !schoolSettings?.academic_year && <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-600"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{lang === 'so' ? 'School Settings kama dejin academic_year. Fadlan marka hore ku deji sannad-dugsiyeedka iyo calendar-ka Settings page-ka; qoondeyn cusub lama kaydin karo ilaa la dejiyo.' : lang === 'am' ? 'በSchool Settings academic_year አልተዘጋጀም። እባክዎ በመጀመሪያ የትምህርት ዘመኑን ያዘጋጁ።' : 'School Settings has no academic_year configured. Set the academic year and calendar in Settings before creating assignments.'}</span></div>}



      <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">

        {statCards.map(({ label, value, icon: Icon, color, bg }) => <div key={label} className={`relative overflow-hidden rounded-2xl border p-5 transition duration-300 hover:-translate-y-0.5 ${panel}`}>

          <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-blue-500/5 blur-2xl" /><div className="relative flex items-center justify-between gap-3"><div><p className={`text-xs font-bold uppercase tracking-wider ${muted}`}>{label}</p><p className="mt-2 text-3xl font-black tabular-nums">{loading ? <Loader2 size={23} className="animate-spin text-blue-500" /> : value}</p></div><span className={`rounded-2xl border p-3 ${bg} ${color}`}><Icon size={23} /></span></div>

        </div>)}

      </section>



      <section className={`rounded-2xl p-3 sm:p-4 ${panel}`}>

        <div className="grid grid-cols-2 gap-2">

          <button type="button" onClick={() => setActiveTab('all')} className={`inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold sm:px-5 ${activeTab === 'all' ? 'border-blue-500/40 bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20' : dark ? 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]' : 'border-slate-200 bg-white/70 text-slate-600 hover:bg-blue-50'}`}><Users size={17} /><span>{lang === 'so' ? 'Dhammaan Macallimiinta' : lang === 'am' ? 'ሁሉም መምህራን' : 'All Teacher List'}</span><span className={`rounded-full px-2 py-0.5 text-xs ${activeTab === 'all' ? 'bg-white/20 text-white' : 'bg-blue-500/10 text-blue-500'}`}>{visibleTeachers.length}</span></button>

          <button type="button" onClick={() => setActiveTab('assigned')} className={`inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold sm:px-5 ${activeTab === 'assigned' ? 'border-blue-500/40 bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20' : dark ? 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]' : 'border-slate-200 bg-white/70 text-slate-600 hover:bg-blue-50'}`}><UserCheck size={17} /><span>{lang === 'so' ? 'Macallimiinta La Qoondeeyey' : lang === 'am' ? 'የተመደቡ መምህራን' : 'Assigned Teachers'}</span><span className={`rounded-full px-2 py-0.5 text-xs ${activeTab === 'assigned' ? 'bg-white/20 text-white' : 'bg-violet-500/10 text-violet-500'}`}>{scopedAssignments.length}</span></button>

        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">

          <div className="relative min-w-0 flex-1"><Search size={17} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} /><input
              value={search}
              onChange={(e) => setSearch(e.target.value.replace(/(^|\\s)(\\S)/g, (_match, space, letter) => `${space}${letter.toUpperCase()}`))}
              placeholder={t.search}
              autoCapitalize="words"
              className={`${inputClass} pl-10 capitalize`}
            /></div>

          <div className="relative sm:w-52"><Filter size={15} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} /><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} pl-9`}><option value="all">{t.allStatuses}</option><option value="active">{t.active}</option><option value="inactive">{t.inactive}</option></select></div>

          {activeTab === 'assigned' && <span className={`text-xs ${muted}`}>{scopedAssignments.length} {t.assignments.toLowerCase()}</span>}

        </div>

        <p className={`mt-3 flex items-start gap-2 text-xs ${muted}`}><AlertCircle size={14} className="mt-0.5 shrink-0 text-blue-500" />{t.assignmentNote}</p>

      </section>



      {activeTab === 'all' ? <section className={`overflow-hidden rounded-2xl ${panel}`}>

        <div className="flex flex-col gap-2 border-b border-slate-500/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold">{lang === 'so' ? 'Dhammaan Macallimiinta' : lang === 'am' ? 'ሁሉም መምህራን' : 'All Teacher List'}</h2><p className={`mt-1 text-xs ${muted}`}>{lang === 'so' ? 'Liiska macallimiinta hore uga diiwaangashan dugsiga.' : lang === 'am' ? 'በትምህርት ቤቱ የተመዘገቡ መምህራን ዝርዝር።' : 'Existing teacher records registered for this school.'}</p></div><span className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-500/10 px-3 py-2 text-xs font-bold text-blue-500"><Users size={15} />{visibleTeachers.length} {lang === 'so' ? 'macallin' : 'teachers'}</span></div>

        {visibleTeachers.length === 0 ? <div className="flex flex-col items-center px-5 py-14 text-center"><div className="mb-4 rounded-2xl bg-blue-500/10 p-4 text-blue-500"><Users size={28} /></div><h3 className={`font-bold ${titleColor}`}>{teachers.length === 0 ? t.noTeachers : t.noResults}</h3><p className={`mt-2 max-w-md text-sm ${muted}`}>{teachers.length === 0 ? (lang === 'so' ? 'Hubi in macallimiinta laga diiwaangeliyey Teachers table.' : 'Teachers will appear here once existing teacher records are available.') : t.noResults}</p></div> : <>

          <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[850px] text-left"><thead><tr className={`border-b text-[11px] uppercase tracking-wider ${dark ? 'border-slate-700/70 bg-slate-900/40 text-slate-400' : 'border-slate-200 bg-slate-50/80 text-slate-500'}`}><th className="px-5 py-3">{t.teacher}</th><th className="px-5 py-3">{t.branch}</th><th className="px-5 py-3">{t.specialization}</th><th className="px-5 py-3">{t.status}</th><th className="px-5 py-3">{t.assignedTo}</th><th className="px-5 py-3 text-right">{t.actions}</th></tr></thead><tbody className="divide-y divide-slate-500/10">{visibleTeachers.map((teacher) => { const user = teacher.user_id ? usersById[teacher.user_id] : undefined; const teacherAssignments = assignments.filter((a) => a.teacher_id === teacher.id); const initials = teacherName(teacher, user).split(/\s+/).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase(); return <tr key={teacher.id} className={`${dark ? 'hover:bg-blue-500/[0.04]' : 'hover:bg-blue-50/70'} transition-colors`}><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 font-bold text-blue-500">{initials}</div><div><p className={`font-bold ${titleColor}`}>{teacherName(teacher, user)}</p><p className={`mt-0.5 text-xs ${muted}`}>{teacher.employee_number || '—'}{teacher.email ? ` · ${teacher.email}` : ''}</p></div></div></td><td className={`px-5 py-4 text-sm ${muted}`}>{branchById[teacher.school_branch_id || '']?.branch_name || branchById[teacher.school_branch_id || '']?.branch_code || (lang === 'so' ? 'Lama cayimin' : 'Not specified')}</td><td className={`px-5 py-4 text-sm ${muted}`}>{teacher.specialization || teacher.qualification || '—'}</td><td className="px-5 py-4"><span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${isActive(teacher.status) ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500' : 'border-slate-500/20 bg-slate-500/10 text-slate-500'}`}>{isActive(teacher.status) ? t.active : t.inactive}</span></td><td className={`px-5 py-4 text-sm ${muted}`}>{teacherAssignments.length ? `${teacherAssignments.length} ${t.assignments.toLowerCase()}` : t.unassigned}</td><td className="px-5 py-4 text-right"><button type="button" disabled={!isActive(teacher.status) || classes.length === 0 || subjects.length === 0} onClick={() => { resetForm(); setForm((prev) => ({ ...prev, teacher_id: teacher.id })); setActiveTab('assigned'); setModalOpen(true); }} className="inline-flex items-center gap-2 rounded-lg border border-blue-600/30 bg-blue-600/10 px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-600/20 disabled:cursor-not-allowed disabled:opacity-40"><Plus size={14} />{lang === 'so' ? 'Qoondee' : lang === 'am' ? 'መድብ' : 'Assign'}</button></td></tr>; })}</tbody></table></div>

          <div className="space-y-3 p-3 md:hidden">{visibleTeachers.map((teacher) => { const user = teacher.user_id ? usersById[teacher.user_id] : undefined; const teacherAssignments = assignments.filter((a) => a.teacher_id === teacher.id); return <article key={teacher.id} className={`rounded-xl border p-4 ${dark ? 'border-slate-700 bg-slate-900/50' : 'border-slate-200 bg-white/80'}`}><div className="flex items-start gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 font-bold text-blue-500">{teacherName(teacher, user).split(/\s+/).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()}</div><div className="min-w-0 flex-1"><h3 className="break-words font-bold">{teacherName(teacher, user)}</h3><p className={`mt-1 break-all text-xs ${muted}`}>{teacher.email || teacher.employee_number || '—'}</p><p className={`mt-2 text-xs ${muted}`}>{teacher.specialization || teacher.qualification || '—'}</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${isActive(teacher.status) ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'}`}>{isActive(teacher.status) ? t.active : t.inactive}</span></div><div className={`mt-3 flex items-center justify-between gap-3 border-t pt-3 ${dark ? 'border-slate-700' : 'border-slate-100'}`}><span className={`text-xs ${muted}`}>{teacherAssignments.length ? `${teacherAssignments.length} ${t.assignments.toLowerCase()}` : t.unassigned}</span><button type="button" disabled={!isActive(teacher.status) || classes.length === 0 || subjects.length === 0} onClick={() => { resetForm(); setForm((prev) => ({ ...prev, teacher_id: teacher.id })); setActiveTab('assigned'); setModalOpen(true); }} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"><Plus size={14} />{lang === 'so' ? 'Qoondee' : lang === 'am' ? 'መድብ' : 'Assign'}</button></div></article>; })}</div>

        </>}

      </section> : <section className={`overflow-hidden rounded-2xl ${panel}`}>

        <div className="flex items-center justify-between border-b border-slate-500/10 px-5 py-4"><div><h2 className="font-bold">{t.lessons}</h2><p className={`mt-1 text-xs ${muted}`}>{t.assignmentInfo}</p></div><span className="rounded-xl bg-blue-500/10 p-2 text-blue-500"><CalendarDays size={20} /></span></div>

        {scopedAssignments.length === 0 ? <div className="flex flex-col items-center px-5 py-14 text-center"><div className="mb-4 rounded-2xl bg-blue-500/10 p-4 text-blue-500"><BookOpen size={28} /></div><h3 className={`font-bold ${titleColor}`}>{assignments.length === 0 ? t.noAssignments : t.noResults}</h3><p className={`mt-2 max-w-md text-sm ${muted}`}>{assignments.length === 0 ? t.noAssignmentsHint : t.noResults}</p><button type="button" onClick={openCreate} disabled={!schoolSettings?.academic_year || !teachers.some((teacher) => isActive(teacher.status)) || classes.length === 0 || subjects.length === 0} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Plus size={16} />{t.add}</button></div> : <>

          <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[900px] text-left"><thead><tr className={`border-b text-[11px] uppercase tracking-wider ${dark ? 'border-slate-700/70 bg-slate-900/40 text-slate-400' : 'border-slate-200 bg-slate-50/80 text-slate-500'}`}><th className="px-5 py-3">{t.teacher}</th><th className="px-5 py-3">{t.class}</th><th className="px-5 py-3">{t.subject}</th><th className="px-5 py-3">{t.branch}</th>
          
<th className="px-5 py-3">{t.academicYear}</th><th className="px-5 py-3 text-right">{t.actions}</th></tr></thead><tbody className="divide-y divide-slate-500/10">{scopedAssignments.map((assignment) => { const teacher = teacherById[assignment.teacher_id] as Teacher | undefined; const cls = classById[assignment.class_id] as SchoolClass | undefined; const subject = subjectById[assignment.subject_id] as Subject | undefined; const user = teacher?.user_id ? usersById[teacher.user_id] : undefined; const branch = branchById[assignment.school_branch_id]; return <tr key={assignment.id} className={`${dark ? 'hover:bg-blue-500/[0.04]' : 'hover:bg-blue-50/70'} transition-colors`}><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 font-bold text-blue-500">{teacherName(teacher || { id: '' }, user).split(/\s+/).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()}</div><div><p className={`font-bold ${titleColor}`}>{teacher ? teacherName(teacher, user) : '—'}</p><p className={`mt-0.5 text-xs ${muted}`}>{teacher?.employee_number || '—'}</p></div></div></td><td className="px-5 py-4"><span className="inline-flex items-center gap-2 text-sm font-semibold"><GraduationCap size={16} className="text-blue-500" />{className(cls)}</span></td><td className="px-5 py-4">
<span className={`inline-flex rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${dark ? 'border-violet-500/20 bg-violet-500/10 text-violet-300' : 'border-violet-200 bg-violet-50 text-violet-700'}`}><>
  {subjectName(subject)}
  {assignment.is_acting_head && (
    <span className="ml-2 inline-flex rounded-full bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-500">
      {t.actingHead}
    </span>
  )}
</>
</span></td><td className={`px-5 py-4 text-sm ${muted}`}>{branch?.branch_name || branch?.branch_code || '—'}</td><td className={`px-5 py-4 text-sm font-medium ${titleColor}`}>{assignment.academic_year || '—'}</td><td className="px-5 py-4"><div className="flex justify-end gap-2"><button title={t.edit} onClick={() => openEdit(assignment)} className="rounded-lg border border-blue-600/30 bg-blue-600/10 p-2 text-blue-600 hover:bg-blue-600/20"><Pencil size={15} /></button><button title={t.confirmDelete} onClick={() => setDeleteTarget(assignment)} className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-2 text-rose-500 hover:bg-rose-500/20"><Trash2 size={15} /></button></div></td></tr>; })}</tbody></table></div>

          <div className="space-y-3 p-3 md:hidden">{scopedAssignments.map((assignment) => { const teacher = teacherById[assignment.teacher_id] as Teacher | undefined; const cls = classById[assignment.class_id] as SchoolClass | undefined; const subject = subjectById[assignment.subject_id] as Subject | undefined; const user = teacher?.user_id ? usersById[teacher.user_id] : undefined; return <article key={assignment.id} className={`rounded-xl border p-4 ${dark ? 'border-slate-700 bg-slate-900/50' : 'border-slate-200 bg-white/80'}`}><div className="flex items-start gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 font-bold text-blue-500">{teacherName(teacher || { id: '' }, user).split(/\s+/).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()}</div><div className="min-w-0 flex-1"><h3 className="break-words font-bold">{teacher ? teacherName(teacher, user) : '—'}</h3><p className={`mt-1 text-xs ${muted}`}>{teacher?.employee_number || '—'}</p></div><div className="flex gap-1"><button aria-label={t.edit} onClick={() => openEdit(assignment)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-600/10"><Pencil size={16} /></button><button aria-label={t.confirmDelete} onClick={() => setDeleteTarget(assignment)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-600/10"><Trash2 size={16} /></button></div></div><div className={`mt-4 grid grid-cols-2 gap-3 border-t pt-3 text-sm ${dark ? 'border-slate-700' : 'border-slate-100'}`}><div><p className={`mb-1 text-[10px] font-bold uppercase ${muted}`}>{t.class}</p><p className="font-semibold">{className(cls)}</p></div><div><p className={`mb-1 text-[10px] font-bold uppercase ${muted}`}>{t.subject}</p>
          <p className="font-semibold">
  {subjectName(subject)}
  {assignment.is_acting_head && (
    <span className="mt-1 block text-xs font-bold text-amber-500">
      {t.actingHead}
    </span>
  )}
</p></div><div><p className={`mb-1 text-[10px] font-bold uppercase ${muted}`}>{t.branch}</p><p>{branchById[assignment.school_branch_id]?.branch_name || '—'}</p></div><div><p className={`mb-1 text-[10px] font-bold uppercase ${muted}`}>{t.academicYear}</p><p>{assignment.academic_year || '—'}</p></div></div></article>; })}</div>

        </>}

      </section>}



    {modalOpen && createPortal(<div className="fixed inset-0 z-[40] flex items-center justify-center overflow-hidden bg-slate-950/70 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) { setModalOpen(false); resetForm(); } }}><section role="dialog" aria-modal="true" aria-labelledby="assignment-modal-title" className={`max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border shadow-2xl sm:max-h-[calc(100dvh-3rem)] ${dark ? 'border-blue-400/20 bg-[#151A24]/95 text-slate-100 shadow-[0_0_45px_rgba(37,99,235,0.30),0_0_90px_rgba(14,165,233,0.12)] backdrop-blur-xl' : 'border-slate-200 bg-white/95 text-slate-900 shadow-[0_20px_70px_rgba(15,23,42,0.18),0_8px_28px_rgba(15,23,42,0.10)] backdrop-blur-xl'}`}>

        <div className={`flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-6 ${dark ? 'border-slate-700' : 'border-slate-100'}`}><div><div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-500"><Link2 size={14} />{t.assignmentInfo}</div><h2 id="assignment-modal-title" className="text-lg font-black">{editing ? t.edit : t.add}</h2><p className={`mt-1 text-xs ${muted}`}>{t.assignmentNote}</p></div><button disabled={saving} onClick={() => { setModalOpen(false); resetForm(); }} className={`rounded-xl p-2 ${dark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'}`} aria-label={t.close}><X size={20} /></button></div>

        <form onSubmit={handleSave} className="space-y-5 p-5 sm:p-6"><div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-bold uppercase tracking-wide">{t.teacher} <span className="text-rose-500">*</span></label><select required value={form.teacher_id} onChange={(e) => setForm((prev) => ({ ...prev, teacher_id: e.target.value }))} className={inputClass}><option value="">{t.selectTeacher}</option>{teachers.filter((teacher) => isActive(teacher.status)).map((teacher) => <option key={teacher.id} value={teacher.id}>{teacherName(teacher, teacher.user_id ? usersById[teacher.user_id] : undefined)}{teacher.employee_number ? ` · ${teacher.employee_number}` : ''}</option>)}</select><p className={`mt-1.5 text-xs ${muted}`}>{t.totalTeachers}: {teachers.length} · {t.activeTeachers}: {activeTeacherCount}</p></div>

          <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-wide">{t.class} <span className="text-rose-500">*</span></label><div className={`${inputClass} max-h-52 space-y-1 overflow-y-auto p-2.5`} role="group" aria-label={t.class}>{classes.map((item) => { const checked = form.class_ids.includes(item.id); return <label key={item.id} className={`flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition ${checked ? 'bg-blue-500/10' : dark ? 'hover:bg-white/5' : 'hover:bg-slate-100'} ${editing ? 'cursor-not-allowed opacity-60' : ''}`}><input type="checkbox" checked={checked} disabled={!!editing || (!checked && form.class_ids.length >= 3)} onChange={(e) => setForm((prev) => ({ ...prev, class_ids: e.target.checked ? [...prev.class_ids, item.id] : prev.class_ids.filter((id) => id !== item.id) }))} className="h-4 w-4 rounded accent-blue-600" /><span className="font-medium">{className(item)}</span></label>; })}{classes.length === 0 && <p className="px-2 py-2 text-xs text-amber-500">{t.noClasses}</p>}</div><p className={`mt-1 text-xs ${muted}`}>{t.selectClassesHint} ({form.class_ids.length}/3)</p></div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide">{t.subject} <span className="text-rose-500">*</span></label>
            <div className={`${inputClass} max-h-52 space-y-1 overflow-y-auto p-2.5`} role="group" aria-label={t.subject}>
              {subjects.map((item) => {
                const checked = form.subject_ids.includes(item.id);
                return (
                  <label key={item.id} className={`flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition ${checked ? 'bg-blue-500/10' : dark ? 'hover:bg-white/5' : 'hover:bg-slate-100'}`}>
                    <input type="checkbox" checked={checked} onChange={(e) => setForm((prev) => ({
                      ...prev,
                      subject_ids: e.target.checked ? [...prev.subject_ids, item.id] : prev.subject_ids.filter((id) => id !== item.id),
                    }))} className="h-4 w-4 rounded accent-blue-600" />
                    <span className="font-medium">{subjectName(item)}{item.subject_code ? ` · ${item.subject_code}` : ''}</span>
                  </label>
                );
              })}
              {subjects.length === 0 && <p className="px-2 py-2 text-xs text-amber-500">{t.noSubjects}</p>}
            </div>
            <p className={`mt-1 text-xs ${muted}`}>
              {lang === 'so' ? 'Dooro hal ama in ka badan maaddo; dhammaantood waxaa loo qoondeynayaa fasallada aad dooratay.' : lang === 'am' ? 'አንድ ወይም ከዚያ በላይ ትምህርቶችን ይምረጡ።' : 'Select one or more subjects. Each selected subject will be assigned to the selected classes.'}
              {' '}({form.subject_ids.length})
            </p>
          </div>

          <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-bold uppercase tracking-wide">{t.actingHeadClassLabel}</label><select value={form.acting_head_class_id} onChange={(e) => setForm((prev) => ({ ...prev, acting_head_class_id: e.target.value }))} className={inputClass}><option value="">{t.noActingHead}</option>{classes.map((item) => <option key={item.id} value={item.id}>{className(item)}</option>)}</select><p className={`mt-1.5 text-xs ${muted}`}>{t.actingHeadHint} {lang === 'so' ? 'Fasalka la doortay si toos ah ayaa loogu dari doonaa qoondeynta maaddada haddii uusan hore ugu jirin fasallada kore.' : 'The selected class will automatically receive this subject assignment if it is not already selected above.'}</p></div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide">{t.academicYear}</label>
            <div className={`${inputClass} flex min-h-[42px] items-center justify-between gap-3 ${!schoolSettings?.academic_year ? 'border-amber-500/50' : ''}`}>
              <span className="font-bold">{schoolSettings?.academic_year || (lang === 'so' ? 'Sannad-dugsiyeed laguma dejin School Settings' : lang === 'am' ? 'በSchool Settings የትምህርት ዘመን አልተዘጋጀም' : 'Academic year is not configured in School Settings')}</span>
              <span className="shrink-0 rounded-lg bg-blue-500/10 px-2.5 py-1 text-xs font-black text-blue-500">
                {String(schoolSettings?.calendar_type || (schoolSettings?.calendar_system === 'ethiopian' ? 'ETH' : schoolSettings?.calendar_system === 'gregorian' ? 'GRE' : '')).toUpperCase() || '—'}
              </span>
            </div>
            <p className={`mt-1.5 text-xs ${muted}`}>
              {lang === 'so' ? 'Sannad-dugsiyeedka iyo calendar-ka waxaa laga maamulaa School Settings. Qoondeyntan waxay kaydinaysaa isla academic_year-ka dugsiga.' : lang === 'am' ? 'የትምህርት ዘመንና ካሌንደር ከSchool Settings ይመጣሉ።' : 'Academic year and calendar are controlled by School Settings. This assignment saves the school’s exact academic_year value.'}
            </p>
          </div>

        </div><div className={`flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end ${dark ? 'border-slate-700' : 'border-slate-100'}`}><button type="button" disabled={saving} onClick={() => { setModalOpen(false); resetForm(); }} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}>{t.cancel}</button><button type="submit" disabled={saving || !schoolSettings?.academic_year || classes.length === 0 || subjects.length === 0 || !form.subject_ids.length || !teachers.some((teacher) => isActive(teacher.status))} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 disabled:opacity-50">{saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}{saving ? t.saving : editing ? t.update : t.create}</button></div></form>

      </section></div>, document.body)}



      {deleteTarget && createPortal(<div className="fixed inset-0 z-[40] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"><section role="alertdialog" aria-modal="true" className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${dark ? 'border-blue-400/20 bg-[#151A24]/95 text-white shadow-[0_0_35px_rgba(37,99,235,0.22)] backdrop-blur-xl' : 'border-slate-200 bg-white/95 text-slate-900 shadow-[0_20px_70px_rgba(15,23,42,0.18)] backdrop-blur-xl'}`}><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500"><Trash2 size={22} /></div><h2 className="text-lg font-black">{t.deleteTitle}</h2><p className={`mt-2 text-sm ${muted}`}>{t.deleteHint}</p><div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button onClick={() => setDeleteTarget(null)} className={`rounded-xl border border-blue-600/40 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-600/10`}>{t.cancel}</button><button onClick={() => void handleDelete()} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">{t.confirmDelete}</button></div></section></div>, document.body)}

    </div>

    </div>

  </div>;

}
export default Teachers;
