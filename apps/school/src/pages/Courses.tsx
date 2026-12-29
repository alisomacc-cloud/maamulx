import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Building2, Edit3, Filter, Library, Loader2, PlusCircle, RefreshCw, Search, ShieldCheck, Trash2, Users, WifiOff, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../contexts/appContext';
import { useAuthStore } from '../lib/authStore';
import { NetworkSensor } from '../components/common/NetworkSensor';

type Role = 'owner' | 'manager' | 'registrar' | '';
type CourseStatus = 'active' | 'inactive';
type SchoolBranch = { id: string; branch_name: string; branch_code?: string | null };
type Subject = { id: string; school_id: string; school_branch_id: string | null; subject_name: string; subject_code: string | null; credits: number | null; status: CourseStatus; created_at?: string; [key: string]: unknown };
type FormData = { subject_name: string; subject_code: string; credits: string; status: CourseStatus };
type Mutation =
  | { id: string; type: 'insert'; payload: Record<string, unknown>; localSubjectId: string; queuedAt: number }
  | { id: string; type: 'update'; subjectId: string; payload: Record<string, unknown>; queuedAt: number }
  | { id: string; type: 'delete'; subjectId: string; schoolId: string; branchId: string | null; queuedAt: number };

const translations = {
  so: { title:"Maamulka Maaddooyinka", subtitle:"Abuur, wax ka beddel, oo la soco maaddooyinka iyo manhajka dugsiga", search:"Ku raadi magaca maaddada ama koodka...", add:"Maaddo Cusub Ku Dar", total:"Wadarta Maaddooyinka", activeTotal:"Maaddooyinka Shaqeeya", name:"Magaca Maaddada", code:"Koodka Maaddada", credits:"Saacadaha / Credits", status:"Xaaladda", actions:"Ficillada", save:"Keydso", cancel:"Jooji", active:"Shaqeynaya", inactive:"Aan shaqaynayn", create:"Diiwaangelinta Maaddo Cusub", edit:"Wax ka beddel Maaddada", confirmDelete:"Tirtir", deleteTitle:"Tirtiridda Maaddada", deleteHint:"Xogtan dib loo soo celin karo ma ahan. Ma hubtaa inaad tirtirto maaddadan?", noClasses:"Wax maaddo ah lama helin.", offline:"Offline ayaad ku jirtaa. Xogta la kaydiyey ayaa la isticmaalayaa.", online:"Online", refresh:"Refresh", refreshing:"Waa la cusboonaysiinayaa...", access:"Kaliya Owner, Manager, iyo Registrar ayaa geli kara boggan.", missingSchool:"Xogta dugsiga lama helin. Fadlan mar kale gal.", missingBranch:"Akoonkaagu ma laha laan loo xilsaaray.", branchScope:"Waxaad arkaysaa maaddooyinka laanta laguu xilsaaray.", schoolScope:"Waxaad arkaysaa maaddooyinka dugsigaaga.", saveError:"Maaddada lama kaydin karin.", deleteError:"Maaddada lama tirtiri karin.", nameRequired:"Fadlan geli magaca maaddada.", pending:"Isbeddello sugaya isku-waafajin", all:"Dhammaan", restricted:"Gelitaanka waa la xaddiday", branch:"Laanta", allBranches:"Dhammaan Laamaha", chooseBranch:"Dooro laanta maaddada" },
  en: { title:"Course Management", subtitle:"Create, update, and monitor school subjects and curriculum", search:"Search by course name or code...", add:"Add New Course", total:"Total Courses", activeTotal:"Active Courses", name:"Course Name", code:"Course Code", credits:"Credits / Hours", status:"Status", actions:"Actions", save:"Save", cancel:"Cancel", active:"Active", inactive:"Inactive", create:"Register New Course", edit:"Edit Course", confirmDelete:"Delete", deleteTitle:"Delete Course", deleteHint:"This action cannot be undone. Are you sure you want to delete this course?", noClasses:"No courses found.", offline:"You are offline. Showing saved data.", online:"Online", refresh:"Refresh", refreshing:"Refreshing...", access:"Only Owner, Manager, and Registrar can access this page.", missingSchool:"School information is missing. Please sign in again.", missingBranch:"Your account has no assigned branch.", branchScope:"Showing courses for your assigned branch.", schoolScope:"Showing courses for your school.", saveError:"Could not save the course.", deleteError:"Could not delete the course.", nameRequired:"Please enter a course name.", pending:"Changes waiting to sync", all:"All", restricted:"Access restricted", branch:"Branch", allBranches:"All Branches", chooseBranch:"Choose course branch" },
  am: { title:"የኮርሶች አስተዳደር", subtitle:"የትምህርት ቤት ትምህርቶችን እና ሥርዓተ ትምህርት ይፍጠሩ፣ ያዘምኑ እና ይቆጣጠሩ", search:"በኮርስ ስም ወይም ኮድ ይፈልጉ...", add:"አዲስ ኮርስ ጨምር", total:"ጠቅላላ ኮርሶች", activeTotal:"ንቁ ኮርሶች", name:"የኮርስ ስም", code:"የኮርስ ኮድ", credits:"ክሬዲቶች / ሰዓታት", status:"ሁኔታ", actions:"ድርጊቶች", save:"አስቀምጥ", cancel:"ሰርዝ", active:"ንቁ", inactive:"የቦዘነ", create:"አዲስ ኮርስ መመዝገቢያ", edit:"ኮርስ አርትዕ", confirmDelete:"ሰርዝ", deleteTitle:"ኮርስ ሰርዝ", deleteHint:"ይህ ድርጊት አይመለስም። እርግጠኛ ነዎት መሰረዝ ይፈልጋሉ?", noClasses:"ምንም ኮርስ አልተገኘም።", offline:"ከመስመር ውጭ ነዎት። የተቀመጠ ውሂብ እየታየ ነው።", online:"Online", refresh:"አድስ", refreshing:"በማደስ ላይ...", access:"ይህን ገጽ Owner፣ Manager እና Registrar ብቻ ማየት ይችላሉ።", missingSchool:"የትምህርት ቤት መረጃ የለም።", missingBranch:"ለመለያዎ ቅርንጫፍ አልተመደበም።", branchScope:"ለእርስዎ የተመደበው ቅርንጫፍ ኮርሶች ብቻ እያዩ ነው።", schoolScope:"የትምህርት ቤትዎን ኮርሶች እያዩ ነው።", saveError:"ኮርሱን ማስቀመጥ አልተቻለም።", deleteError:"ኮርሱን መሰረዝ አልተቻለም።", nameRequired:"እባክዎ የኮርስ ስም ያስገቡ።", pending:"ለማመሳሰል የሚጠብቁ ለውጦች", all:"ሁሉም", restricted:"መግቢያ ተገድቧል", branch:"ቅርንጫፍ", allBranches:"ሁሉም ቅርንጫፎች", chooseBranch:"የኮርሱን ቅርንጫፍ ይምረጡ" }
} as const;

type Lang = keyof typeof translations;
const CACHE = 'maamulx_courses_cache_v3';
// Keep the Courses profile in its own cache and share the verified session profile
// with Teachers/Classes so role and school/branch assignment survive offline reloads.
const PROFILE_CACHE = 'maamulx_courses_profile_v1';
const SHARED_PROFILE_CACHE = 'maamulx_teacher_assignments_profile_v1';
const BRANCH_CACHE = 'maamulx_school_branches_cache_v1';
const QUEUE = 'maamulx_courses_queue_v2';
const initialForm: FormData = { subject_name:'', subject_code:'', credits:'', status:'active' };

const normalizeRole = (v: unknown) => String(v ?? '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
const canonicalRole = (v: unknown): Role => {
  const r = normalizeRole(v);
  if (['owner','school owner','schoolowner','school admin','school administrator','super admin','superadmin'].includes(r)) return 'owner';
  if (['manager','school manager','branch manager','school branch manager'].includes(r)) return 'manager';
  if (['registrar','school registrar','admission registrar','admissions registrar'].includes(r)) return 'registrar';
  return '';
};

const readStore = <T,>(key: string, fallback: T): T => { try { if (typeof localStorage === 'undefined') return fallback; const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } };
const writeStore = (key: string, value: unknown) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('Courses cache could not be saved:', e); } };
const makeId = () => typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function Courses() {
  const { darkMode, language } = useApp();
  const dark = darkMode;
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const { profile } = useAuthStore();
  const [sessionProfile, setSessionProfile] = useState<Record<string, any> | null>(() =>
    (profile as Record<string, any> | null) || readStore<Record<string, any> | null>(PROFILE_CACHE, null) || readStore<Record<string, any> | null>(SHARED_PROFILE_CACHE, null)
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

  const [subjectsList, setSubjectsList] = useState<Subject[]>([]);
  const [branches, setBranches] = useState<SchoolBranch[]>(() => readStore<SchoolBranch[]>(`${BRANCH_CACHE}_${schoolId}`, []));
  const [selectedBranchId, setSelectedBranchId] = useState('all');
  const [formBranchId, setFormBranchId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [formData, setFormData] = useState<FormData>(initialForm);
  const [saving, setSaving] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Delete Target Portal Modal State
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState(false);

  const allowed = role === 'owner' || role === 'manager' || role === 'registrar';
  const branchScoped = role === 'manager' || role === 'registrar';
  const cacheKey = `${CACHE}_${schoolId}_${branchScoped ? branchId : (selectedBranchId === 'all' ? 'all' : selectedBranchId)}`;
  const queueKey = `${QUEUE}_${schoolId}`;

  const pageClass = `relative min-h-screen min-w-0 px-1 pt-0 pb-2 sm:px-2 sm:pt-0.5 sm:pb-4 lg:px-3 transition-colors duration-300 overflow-x-hidden font-sans ${darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'}`;
  const cardClass = `rounded-2xl border p-4 sm:p-5 backdrop-blur-md transition-all ${darkMode ? 'bg-[#111827]/95 border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,.12)]' : 'bg-white/95 border-blue-100 shadow-[0_10px_30px_-10px_rgba(15,23,42,.10)]'}`;
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white placeholder:text-slate-500' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'}`;
  const filterSelectClass = `rounded-xl border px-3 py-2.5 text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-500/30 ${darkMode ? 'bg-[#0F172A] border-slate-700/80 text-white' : 'bg-white border-slate-200 text-slate-900'}`;

  const getQueue = useCallback(() => {
    const queue = readStore<Mutation[]>(queueKey, []);
    setPendingCount(queue.length);
    return queue;
  }, [queueKey]);

  const inScope = useCallback((item: Subject) => {
    if (item.school_id !== schoolId) return false;
    if (branchScoped) return Boolean(branchId) && item.school_branch_id === branchId;
    return role === 'owner' && selectedBranchId !== 'all' ? item.school_branch_id === selectedBranchId : true;
  }, [schoolId, branchScoped, branchId, role, selectedBranchId]);

  const saveCache = useCallback((rows: Subject[]) => {
    writeStore(cacheKey, rows);
    setSubjectsList(rows);
  }, [cacheKey]);

  const resolveRole = useCallback(async () => {
    setRoleLoading(true);
    const readCachedProfile = () => {
      const courseProfile = readStore<Record<string, any> | null>(PROFILE_CACHE, null);
      const sharedProfile = readStore<Record<string, any> | null>(SHARED_PROFILE_CACHE, null);
      const storeProfile = profile as Record<string, any> | null;
      // Prefer the persistent verified profile shared with Classes/Teachers over
      // an in-memory auth-store profile that may be incomplete during offline startup.
      return [sharedProfile, courseProfile, storeProfile].find((item) => item && (
        item.role_name || item.role?.name || typeof item.role === 'string' || item.user_role || item.role_key
      )) || sharedProfile || courseProfile || storeProfile;
    };
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      let authUser = sessionData?.session?.user ?? null;
      const cachedProfile = readCachedProfile();
      if (!authUser && typeof navigator !== 'undefined' && navigator.onLine) {
        try {
          const { data: userData, error: userError } = await supabase.auth.getUser();
          if (!userError) authUser = userData?.user ?? null;
        } catch { /* Continue with cached identity if the network/auth endpoint is unavailable. */ }
      }
      if (!authUser && typeof navigator !== 'undefined' && !navigator.onLine && cachedProfile?.authUserId) {
        authUser = { id: cachedProfile.authUserId } as any;
      }
      if (!authUser) {
        // A cached identity may be used only while offline. If online auth explicitly
        // has no session, do not grant access from an old cached role/profile.
        const offline = typeof navigator !== 'undefined' && !navigator.onLine;
        const fallback = offline ? cachedProfile : null;
        if (fallback && (fallback.school_id || fallback.business_school_id) && fallback.authUserId) {
          const resolved = canonicalRole(fallback.role_name || fallback.role?.name || (typeof fallback.role === 'string' ? fallback.role : '') || fallback.user_role || fallback.role_key);
          setSessionProfile(fallback); setRole(resolved);
        } else { setSessionProfile(null); setRole(''); }
        return;
      }

      let mergedProfile: Record<string, any> | null = null;
      const storeProfile = profile as Record<string, any> | null;
      if (storeProfile && (!storeProfile.id || storeProfile.id === authUser.id) &&
          (storeProfile.school_id || storeProfile.business_school_id || storeProfile.school_branch_id || storeProfile.branch_id)) {
        mergedProfile = { ...storeProfile, id: authUser.id, authUserId: authUser.id };
      }

      if (typeof navigator === 'undefined' || navigator.onLine) {
        // users is the primary schema in this project; profiles is optional in some deployments.
        try {
          const { data: userRow, error: userError } = await supabase.from('users').select('*').eq('id', authUser.id).maybeSingle();
          if (!userError && userRow) mergedProfile = { ...(mergedProfile || {}), ...(userRow as Record<string, any>), id: authUser.id, authUserId: authUser.id };
        } catch (error) { console.warn('Courses users lookup unavailable:', error); }
        if (!mergedProfile || !canonicalRole(mergedProfile.role_name || mergedProfile.role?.name || mergedProfile.role || mergedProfile.user_role || mergedProfile.role_key)) {
          try {
            const { data: profileRow, error: profileError } = await supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
            if (!profileError && profileRow) mergedProfile = { ...(mergedProfile || {}), ...(profileRow as Record<string, any>), id: authUser.id, authUserId: authUser.id };
          } catch { /* profiles table may not exist; users/cache remains the fallback. */ }
        }
      } else if (cachedProfile?.authUserId === authUser.id) {
        mergedProfile = { ...(mergedProfile || {}), ...cachedProfile, id: authUser.id, authUserId: authUser.id };
      }

      if ((!mergedProfile || !mergedProfile.school_id) && cachedProfile?.authUserId === authUser.id) {
        mergedProfile = { ...(mergedProfile || {}), ...cachedProfile, id: authUser.id, authUserId: authUser.id };
      }
      if (!mergedProfile || (mergedProfile.authUserId && mergedProfile.authUserId !== authUser.id)) {
        setSessionProfile(null); setRole(''); return;
      }

      let roleValue: unknown = mergedProfile.role_name || mergedProfile.role?.name ||
        (typeof mergedProfile.role === 'string' ? mergedProfile.role : '') || mergedProfile.role_key || mergedProfile.user_role || '';
      let resolved = canonicalRole(roleValue);
      if (!resolved && mergedProfile.role_id && typeof navigator !== 'undefined' && navigator.onLine) {
        try {
          const { data: roleRow, error: roleError } = await supabase.from('roles').select('*').eq('id', mergedProfile.role_id).maybeSingle();
          if (!roleError && roleRow) {
            roleValue = roleRow.name || roleRow.role || roleRow.title || '';
            resolved = canonicalRole(roleValue);
          }
        } catch (error) { console.warn('Courses role lookup unavailable:', error); }
      }
      if (resolved) mergedProfile = { ...mergedProfile, role_name: resolved, authUserId: authUser.id };
      setSessionProfile(mergedProfile);
      writeStore(PROFILE_CACHE, mergedProfile);
      writeStore(SHARED_PROFILE_CACHE, mergedProfile);
      setRole(resolved);
    } catch (error) {
      console.error('Unable to resolve Courses session/profile:', error);
      const fallback = readCachedProfile();
      if (fallback) {
        const resolved = canonicalRole(fallback.role_name || fallback.role?.name || (typeof fallback.role === 'string' ? fallback.role : '') || fallback.user_role || fallback.role_key);
        setSessionProfile(fallback); setRole(resolved);
      } else { setSessionProfile(null); setRole(''); }
    } finally { setRoleLoading(false); }
  }, [profile]);

  const fetchCourses = useCallback(async () => {
    if (!schoolId || !allowed) { setSubjectsList([]); setLoading(false); return; }
    if (branchScoped && !branchId) { setSubjectsList([]); setLoading(false); setNotice({text:t.missingBranch,kind:'error'}); return; }
    const cachedBranches = readStore<SchoolBranch[]>(`${BRANCH_CACHE}_${schoolId}`, []);
    if (cachedBranches.length) setBranches(cachedBranches);
    const cachedFirst = readStore<Subject[]>(cacheKey, []).filter(inScope);
    if (cachedFirst.length) setSubjectsList(cachedFirst);
    setLoading(cachedFirst.length === 0);
    try {
      {
        const branchResult = await supabase.from('school_branches').select('id,branch_name,branch_code').eq('school_id', schoolId).order('branch_name');
        if (branchResult.error && branchResult.error.code !== '42P01') throw branchResult.error;
        const branchRows = (branchResult.data || []) as SchoolBranch[];
        setBranches(branchRows);
        writeStore(`${BRANCH_CACHE}_${schoolId}`, branchRows);
      }
      let query = supabase.from('subjects').select('*').eq('school_id', schoolId).order('created_at', {ascending:false});
      if (branchScoped) query = query.eq('school_branch_id', branchId);
      else if (role === 'owner' && selectedBranchId !== 'all') query = query.eq('school_branch_id', selectedBranchId);
      const { data, error } = await query;
      if (error) throw error;
      saveCache(((data || []) as Subject[]).filter(inScope));
      setNotice(null);
    } catch (error) {
      console.error('Fetching subjects failed:', error);
      const cached = readStore<Subject[]>(cacheKey, []).filter(inScope);
      setSubjectsList(cached);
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
            const { data, error } = await supabase.from('subjects').insert([mutation.payload]).select('*').single();
            if (error) throw error;
            if (data && mutation.localSubjectId) {
              const remoteId = String((data as Subject).id);
              localToRemote.set(mutation.localSubjectId, remoteId);
              setSubjectsList(current => current.map(row => row.id === mutation.localSubjectId ? data as Subject : row));
            }
          } else if (mutation.type === 'update') {
            const targetId = localToRemote.get(mutation.subjectId) || mutation.subjectId;
            if (targetId.startsWith('local-')) throw new Error('Queued local course has not synced yet.');
            let query = supabase.from('subjects').update(mutation.payload).eq('id', targetId).eq('school_id', schoolId);
            if (branchScoped) query = query.eq('school_branch_id', branchId);
            const { error } = await query;
            if (error) throw error;
          } else {
            const targetId = localToRemote.get(mutation.subjectId) || mutation.subjectId;
            if (targetId.startsWith('local-')) {
              setSubjectsList(current => current.filter(row => row.id !== targetId));
            } else {
              let query = supabase.from('subjects').delete().eq('id', targetId).eq('school_id', mutation.schoolId);
              if (mutation.branchId) query = query.eq('school_branch_id', mutation.branchId);
              const { error } = await query;
              if (error) throw error;
            }
          }
        } catch (error) {
          console.warn('A queued Courses change could not sync yet:', error);
          // If insert already succeeded but a later update/delete failed, keep the remote ID for retry.
          if (mutation.type === 'update') {
            const remoteId = localToRemote.get(mutation.subjectId);
            remaining.push(remoteId ? { ...mutation, subjectId: remoteId } : mutation);
          } else if (mutation.type === 'delete') {
            const remoteId = localToRemote.get(mutation.subjectId);
            remaining.push(remoteId ? { ...mutation, subjectId: remoteId } : mutation);
          } else remaining.push(mutation);
        }
      }
      writeStore(queueKey, remaining);
      setPendingCount(remaining.length);
      if (remaining.length < pending.length) {
        setNotice({text:remaining.length ? t.pending : (lang === 'so' ? 'Isbeddelladii offline waa la isku waafajiyey.' : lang === 'am' ? 'የከመስመር ውጭ ለውጦች ተመሳስለዋል።' : 'Offline changes synced successfully.'),kind:remaining.length ? 'info' : 'success'});
        await fetchCourses();
      }
    } finally { syncingRef.current = false; }
  }, [isOnline, schoolId, allowed, queueKey, branchScoped, branchId, t.pending, lang, fetchCourses]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCourses();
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
    if (!schoolId || !allowed || (branchScoped && !branchId)) { setSubjectsList([]); setLoading(false); return; }
    void fetchCourses();
  }, [roleLoading, schoolId, allowed, branchScoped, branchId, fetchCourses]);

  useEffect(() => {
    if (isOnline && !roleLoading && allowed && schoolId) void syncPendingChanges();
  }, [isOnline, roleLoading, allowed, schoolId, syncPendingChanges]);

  const filteredCourses = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return subjectsList.filter(item => {
      const matchesSearch = String(item.subject_name || '').toLowerCase().includes(term) || String(item.subject_code || '').toLowerCase().includes(term);
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesBranch = selectedBranchId === 'all' || item.school_branch_id === selectedBranchId;
      return matchesSearch && matchesStatus && matchesBranch;
    });
  }, [subjectsList, searchTerm, statusFilter, selectedBranchId]);

  const activeCount = subjectsList.filter(item => item.status === 'active').length;
  const openNew = () => { setEditingSubject(null); setFormData(initialForm); setFormBranchId(role === 'owner' ? (selectedBranchId !== 'all' ? selectedBranchId : '') : branchId); setIsModalOpen(true); };
  const handleEdit = (subject: Subject) => {
    if (!inScope(subject)) { setNotice({text:t.access,kind:'error'}); return; }
    setEditingSubject(subject);
    setFormBranchId(subject.school_branch_id || '');
    setFormData({subject_name:subject.subject_name || '',subject_code:subject.subject_code || '',credits:String(subject.credits ?? ''),status:subject.status || 'active'});
    setIsModalOpen(true);
  };

  const handleSaveCourse = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!schoolId || !allowed || (branchScoped && !branchId)) {
      setNotice({text:!schoolId ? t.missingSchool : !allowed ? t.access : t.missingBranch,kind:'error'}); return;
    }
    const subjectName = formData.subject_name.trim();
    if (!subjectName) { setNotice({text:t.nameRequired,kind:'error'}); return; }
    const targetBranchId = branchScoped ? branchId : (role === 'owner' ? (formBranchId || (selectedBranchId !== 'all' ? selectedBranchId : editingSubject?.school_branch_id || '')) : (editingSubject?.school_branch_id || branchId));
    if (!targetBranchId) { setNotice({text:t.chooseBranch,kind:'error'}); return; }
    const payload: Record<string, unknown> = {
      school_id:schoolId,
      school_branch_id:targetBranchId,
      subject_name:subjectName,
      subject_code:formData.subject_code.trim() || null,
      credits:Number(formData.credits) > 0 ? Number(formData.credits) : 3,
      status:formData.status,
    };
    setSaving(true);
    try {
      if (editingSubject) {
        if (!inScope(editingSubject)) throw new Error('Subject is outside assigned branch scope.');
        const updated = {...editingSubject,...payload} as Subject;
        if (isOnline) {
          let updateQuery = supabase.from('subjects').update(payload).eq('id',editingSubject.id).eq('school_id',schoolId);
          if (branchScoped) updateQuery = updateQuery.eq('school_branch_id', branchId);
          else if (role === 'owner' && selectedBranchId !== 'all') updateQuery = updateQuery.eq('school_branch_id', selectedBranchId);
          const {error} = await updateQuery;
          if (error) throw error;
        } else {
          const queue = getQueue();
          queue.push({id:makeId(),type:'update',subjectId:editingSubject.id,payload,queuedAt:Date.now()});
          writeStore(queueKey,queue); setPendingCount(queue.length);
        }
        saveCache(subjectsList.map(item => item.id === editingSubject.id ? updated : item));
        setNotice({text:isOnline ? (lang === 'so' ? 'Xogta maaddada waa la cusboonaysiiyey!' : lang === 'am' ? 'የክፍሉ መረጃ ተዘምኗል!' : 'Course details updated!') : t.pending,kind:'success'});
      } else {
        const localRow = {id:makeId(),...payload,created_at:new Date().toISOString()} as Subject;
        if (isOnline) {
          const {data,error} = await supabase.from('subjects').insert([payload]).select('*').single();
          if (error) throw error;
          saveCache([data as Subject,...subjectsList]);
        } else {
          saveCache([localRow,...subjectsList]);
          const queue = getQueue();
          queue.push({id:makeId(),type:'insert',payload,localSubjectId:localRow.id,queuedAt:Date.now()});
          writeStore(queueKey,queue); setPendingCount(queue.length);
        }
        setNotice({text:isOnline ? (lang === 'so' ? 'Maaddada si guul leh ayaa loo abuuray!' : lang === 'am' ? 'ኮርሱ በተሳካ ሁኔታ ተፈጥሯል!' : 'Course created successfully!') : t.pending,kind:'success'});
      }
      setIsModalOpen(false); setEditingSubject(null); setFormData(initialForm);
      if (isOnline) await fetchCourses();
    } catch (error) {
      console.error('Saving subject failed:',error);
      setNotice({text:t.saveError,kind:'error'});
    } finally { setSaving(false); }
  };

  const confirmDeleteSubject = async () => {
    if (!deleteTarget) return;
    const item = deleteTarget;
    if (!inScope(item)) { setNotice({text:t.access,kind:'error'}); setDeleteTarget(null); return; }
    
    setDeleting(true);
    const previous = subjectsList;
    const next = subjectsList.filter(row => row.id !== item.id);
    saveCache(next);

    if (!isOnline) {
      const queue = getQueue();
      queue.push({id:makeId(),type:'delete',subjectId:item.id,schoolId,branchId:branchScoped ? branchId : item.school_branch_id,queuedAt:Date.now()});
      writeStore(queueKey,queue); 
      setPendingCount(queue.length); 
      setNotice({text:t.pending,kind:'success'}); 
      setDeleting(false);
      setDeleteTarget(null);
      return;
    }

    try {
      let query = supabase.from('subjects').delete().eq('id',item.id).eq('school_id',schoolId);
      if (branchScoped) query = query.eq('school_branch_id',branchId);
      const {error} = await query;
      if (error) throw error;
      setNotice({text:lang === 'so' ? 'Maaddada waa la tirtiray!' : lang === 'am' ? 'ኮርሱ ተሰርዟል!' : 'Course deleted successfully!',kind:'success'});
      await fetchCourses();
    } catch (error) {
      console.error('Deleting subject failed:',error); 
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
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">{[1,2].map(n=><div key={n} className={`h-28 rounded-2xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>)}</div><div className={`h-16 rounded-2xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>{[1,2,3,4,5].map(n=><div key={n} className={`h-12 rounded-xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>)}</div></div>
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

       <div className={`relative w-full max-w-none min-w-0 mt-0 rounded-2xl sm:rounded-3xl border px-2.5 pt-1 pb-3 sm:px-4 sm:pt-1.5 sm:pb-4 lg:px-5 lg:pt-2 lg:pb-5 ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>

        <div className="relative z-10 min-w-0 space-y-3.5 sm:space-y-4 lg:space-y-5">
          
          {/* Header Section: Title + Online Status + Refresh Button + Add Course Button */}
          <header className="flex w-full min-w-0 flex-col gap-2.5 border-b border-slate-700/20 pb-3 sm:gap-3 sm:pb-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex w-full min-w-0 items-center gap-2 sm:gap-3 xl:flex-1">
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl ${darkMode ? 'bg-blue-500/15 text-blue-300 border border-blue-400/20' : 'bg-blue-50/800 text-blue-700 border border-blue-200'}`}>
                <BookOpen size={20} className="sm:h-[22px] sm:w-[22px]"/>
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="break-words text-base font-black leading-tight tracking-tight sm:text-2xl lg:text-3xl">{t.title}</h1>
                <p className={`mt-1 max-w-2xl text-[10px] leading-4 sm:mt-0.5 sm:text-sm sm:leading-5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t.subtitle}</p>
              </div>
            </div>
            
            {/* Responsive actions: grid on phones, flexible row on larger screens */}
            <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-start xl:w-auto xl:justify-end">
              {/* Online / Offline Status Badge */}
              <div className={`col-span-2 inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-bold sm:col-span-1 sm:px-3.5 sm:text-xs ${isOnline ? (darkMode ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-emerald-200 bg-emerald-50 text-emerald-700') : (darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-amber-200 bg-amber-50 text-amber-700')}`}>
                <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                {isOnline ? t.online : 'Offline'}
              </div>

              {/* Refresh Button */}
              <button 
                onClick={handleRefresh} 
                disabled={refreshing}
                className={`inline-flex min-w-0 w-full items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-[11px] font-bold transition cursor-pointer sm:w-auto sm:gap-2 sm:px-4 sm:text-sm ${darkMode ? 'border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-400' : ''}/>
                <span className="truncate">{refreshing ? t.refreshing : t.refresh}</span>
              </button>

              {/* Add Course Button */}
              <button 
                onClick={openNew} 
                className="inline-flex min-w-0 w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-2 py-2.5 text-[11px] font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 sm:w-auto sm:gap-2 sm:px-5 sm:text-sm"
              >
                <PlusCircle size={18}/>
                <span className="truncate">{t.add}</span>
              </button>
            </div>
          </header>

          {/* Scope Info Banner */}
          <div className={`flex min-w-0 flex-col items-start justify-between gap-2 rounded-2xl border p-2.5 text-[11px] sm:flex-row sm:items-center sm:gap-3 sm:p-3 sm:text-xs ${darkMode ? 'border-slate-800 bg-[#0F172A]/70 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
            <div className="flex min-w-0 items-start gap-2 text-xs font-medium">
              <ShieldCheck size={16} className="text-blue-500" />
              <span className="min-w-0 break-words">{branchScoped ? `${t.branchScope} (${branches.find(b=>b.id===branchId)?.branch_name || 'Assigned Branch'})` : t.schoolScope}</span>
            </div>
            {role !== 'owner' && (
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Building2 size={15} className="text-blue-400" />
                <span>{branches.find(b=>b.id===branchId)?.branch_name || 'Assigned Branch'}</span>
              </div>
            )}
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
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
            <div className={`${cardClass} flex items-center justify-between`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${darkMode?'text-slate-400':'text-slate-500'}`}>{t.total}</p>
                <h3 className="text-2xl font-black mt-1">{subjectsList.length}</h3>
              </div>
              <div className={`p-3 rounded-xl border ${darkMode?'bg-blue-500/10 border-blue-500/20 text-blue-300':'bg-blue-50 border-blue-100 text-blue-600'}`}>
                <BookOpen size={22}/>
              </div>
            </div>

            <div className={`${cardClass} flex items-center justify-between`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${darkMode?'text-slate-400':'text-slate-500'}`}>{t.activeTotal}</p>
                <h3 className="text-2xl font-black mt-1">{activeCount}</h3>
              </div>
              <div className={`p-3 rounded-xl border ${darkMode?'bg-emerald-500/10 border-emerald-500/20 text-emerald-300':'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                <ShieldCheck size={22}/>
              </div>
            </div>
          </div>

          {/* Filters Bar Section */}
          <div className={cardClass}>
            <div className="flex items-center gap-2 mb-3 font-bold text-xs uppercase tracking-wider text-blue-400">
              <Filter size={15} />
              <span>Filters</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              {/* Search Bar */}
              <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${darkMode ? 'bg-[#0F172A] border-slate-700/80 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
                <Search size={18} className="text-slate-400 shrink-0" />
                <input 
                  value={searchTerm} 
                  onChange={e => setSearchTerm(e.target.value)} 
                  placeholder={t.search} 
                  className="w-full bg-transparent outline-none text-xs sm:text-sm placeholder:text-slate-500"
                />
              </div>

              {/* Branch Selector Filter (if Owner) */}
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

              {/* Status Filter */}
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
          
          {/* Main Courses Data Table */}
          <div className={`${cardClass} min-w-0 p-3 sm:p-4 lg:p-5`}>
            <div className="mb-3 flex min-w-0 items-center justify-between gap-2 sm:mb-4">
              <div className="flex min-w-0 items-center gap-2">
                <Library size={19} className="shrink-0 text-blue-500"/>
                <h2 className="truncate text-sm font-bold sm:text-base">{t.title}</h2>
              </div>
              <span className={`shrink-0 text-[11px] sm:text-xs ${darkMode?'text-slate-400':'text-slate-500'}`}>{filteredCourses.length} / {subjectsList.length}</span>
            </div>

            {/* Desktop / tablet table */}
            <div className="hidden min-w-0 overflow-x-auto md:block">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className={`border-b text-xs uppercase tracking-wider ${darkMode?'border-slate-800 text-slate-400':'border-slate-200 text-slate-500'}`}>
                    <th className="px-4 py-3">{t.name}</th>
                    <th className="px-4 py-3">{t.code}</th>
                    <th className="px-4 py-3">{t.credits}</th>
                    <th className="px-4 py-3">{t.status}</th>
                    <th className="px-4 py-3 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-sm ${darkMode?'divide-slate-800/70':'divide-slate-100'}`}>
                  {filteredCourses.length ? filteredCourses.map(item => (
                    <tr key={item.id} className={darkMode ? 'hover:bg-blue-500/5' : 'hover:bg-blue-50/70'}>
                      <td className={`px-4 py-3 font-bold ${darkMode?'text-slate-100':'text-slate-800'}`}><span className="capitalize">{item.subject_name}</span></td>
                      <td className={`px-4 py-3 ${darkMode?'text-slate-300':'text-slate-600'}`}><span className="uppercase">{item.subject_code || '—'}</span></td>
                      <td className={`px-4 py-3 ${darkMode?'text-slate-300':'text-slate-600'}`}>{item.credits ?? '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${item.status==='active'?(darkMode?'border-emerald-500/20 bg-emerald-500/10 text-emerald-300':'border-emerald-200 bg-emerald-50 text-emerald-700'):(darkMode?'border-rose-500/20 bg-rose-500/10 text-rose-300':'border-rose-200 bg-rose-50 text-rose-700')}`}>
                          {item.status==='active'?t.active:t.inactive}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button onClick={()=>handleEdit(item)} title="Edit" aria-label="Edit course" className={`mr-1 rounded-lg p-2 transition ${darkMode?'bg-blue-500/10 text-blue-300 hover:bg-blue-500/20':'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
                          <Edit3 size={16}/>
                        </button>
                        <button onClick={()=>setDeleteTarget(item)} title="Delete" aria-label="Delete course" className={`rounded-lg p-2 transition ${darkMode?'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20':'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}>
                          <Trash2 size={16}/>
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className={`py-12 text-center ${darkMode?'text-slate-400':'text-slate-500'}`}>
                        <Users size={28} className="mx-auto mb-2 opacity-50"/>
                        {t.noClasses}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile course cards */}
            <div className="grid min-w-0 grid-cols-1 gap-2.5 md:hidden">
              {filteredCourses.length ? filteredCourses.map(item => (
                <article key={item.id} className={`min-w-0 rounded-xl border p-3 ${darkMode?'border-slate-700/80 bg-slate-900/60':'border-slate-200 bg-slate-50/80'}`}>
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className={`break-words text-sm font-bold leading-5 ${darkMode?'text-slate-100':'text-slate-800'}`}>{item.subject_name}</h3>
                      <p className={`mt-1 break-all text-[11px] font-semibold uppercase tracking-wide ${darkMode?'text-slate-400':'text-slate-500'}`}>{item.subject_code || '—'}</p>
                    </div>
                    <span className={`inline-flex max-w-[42%] shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold ${item.status==='active'?(darkMode?'border-emerald-500/20 bg-emerald-500/10 text-emerald-300':'border-emerald-200 bg-emerald-50 text-emerald-700'):(darkMode?'border-rose-500/20 bg-rose-500/10 text-rose-300':'border-rose-200 bg-rose-50 text-rose-700')}`}>
                      {item.status==='active'?t.active:t.inactive}
                    </span>
                  </div>
                  <div className={`mt-3 flex items-center justify-between gap-3 border-t pt-2.5 ${darkMode?'border-slate-700/70':'border-slate-200'}`}>
                    <div className="min-w-0">
                      <p className={`text-[10px] font-semibold uppercase tracking-wider ${darkMode?'text-slate-500':'text-slate-500'}`}>{t.credits}</p>
                      <p className={`mt-0.5 text-sm font-bold ${darkMode?'text-slate-200':'text-slate-700'}`}>{item.credits ?? '—'}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button onClick={()=>handleEdit(item)} title="Edit" aria-label="Edit course" className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition ${darkMode?'bg-blue-500/10 text-blue-300 hover:bg-blue-500/20':'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
                        <Edit3 size={16}/>
                      </button>
                      <button onClick={()=>setDeleteTarget(item)} title="Delete" aria-label="Delete course" className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition ${darkMode?'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20':'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}>
                        <Trash2 size={16}/>
                      </button>
                    </div>
                  </div>
                </article>
              )) : (
                <div className={`rounded-xl border border-dashed px-3 py-10 text-center text-sm ${darkMode?'border-slate-700 text-slate-400':'border-slate-200 text-slate-500'}`}>
                  <Users size={28} className="mx-auto mb-2 opacity-50"/>
                  {t.noClasses}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Course Modal (Create / Edit) */}
      {isModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[40] flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-950/70 p-2 backdrop-blur-md sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setIsModalOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-modal-title"
            className={`relative my-auto flex max-h-[calc(100dvh-1rem)] w-full max-w-3xl min-w-0 flex-col overflow-hidden rounded-2xl border shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl ${darkMode?'bg-[#111827] border-blue-500/30 text-white shadow-[0_0_35px_rgba(37,99,235,.15)]':'bg-white border-slate-200 text-slate-900 shadow-[0_20px_60px_rgba(15,23,42,.18)]'}`}
          >
            <div className={`sticky top-0 z-10 flex min-w-0 items-center justify-between gap-3 border-b px-4 py-3 sm:px-6 sm:py-4 ${darkMode ? 'border-slate-800 bg-[#111827]' : 'border-slate-100 bg-white'}`}>
              <div>
                <div className="text-xs font-bold tracking-widest uppercase text-blue-500">MaamulX</div>
                <h3 id="course-modal-title" className="break-words text-base font-bold sm:text-lg">{editingSubject?t.edit:t.create}</h3>
              </div>
              <button type="button" onClick={()=>setIsModalOpen(false)} aria-label="Close modal" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${darkMode?'text-slate-300 hover:bg-slate-800':'text-slate-600 hover:bg-slate-100'}`}>
                <X size={20}/>
              </button>
            </div>
            
            <form onSubmit={handleSaveCourse} className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {role === 'owner' && (
                <div className="min-w-0 sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold">{t.branch}</label>
                  <select required value={formBranchId} onChange={e=>setFormBranchId(e.target.value)} className={inputClass}>
                    <option value="">{t.chooseBranch}</option>
                    {branches.map(b=><option key={b.id} value={b.id}>{b.branch_name || b.branch_code || b.id}</option>)}
                  </select>
                </div>
              )}
              <div className="min-w-0 sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold">{t.name}</label>
                <input required value={formData.subject_name} onChange={e=>setFormData(p=>({...p,subject_name:e.target.value.replace(/\b\w/g, letter=>letter.toUpperCase())}))} className={`${inputClass} capitalize`} placeholder="Ex: Mathematics / Physics"/>
              </div>
              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-semibold">{t.code}</label>
                <input value={formData.subject_code} onChange={e=>setFormData(p=>({...p,subject_code:e.target.value.toUpperCase()}))} className={`${inputClass} uppercase`} placeholder="Ex: MTH-101"/>
              </div>
              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-semibold">{t.credits}</label>
                <input type="number" min="1" value={formData.credits} onChange={e=>setFormData(p=>({...p,credits:e.target.value}))} className={inputClass} placeholder="Ex: 3"/>
              </div>
              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-semibold">{t.status}</label>
                <select value={formData.status} onChange={e=>setFormData(p=>({...p,status:e.target.value as CourseStatus}))} className={inputClass}>
                  <option value="active">{t.active}</option>
                  <option value="inactive">{t.inactive}</option>
                </select>
              </div>

              <div className={`rounded-xl px-3 py-2 text-xs sm:col-span-2 ${darkMode?'bg-blue-500/10 text-blue-200':'bg-blue-50 text-blue-800'}`}>
                {branchScoped?t.branchScope:t.schoolScope}
              </div>
              </div>

              <div className={`mt-4 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end sm:gap-3 ${darkMode?'border-slate-800':'border-slate-100'}`}>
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
        <div className="fixed inset-0 z-[40] flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-950/70 p-2 backdrop-blur-md sm:items-center sm:p-4" onMouseDown={e=>{if(e.target===e.currentTarget&&!deleting)setDeleteTarget(null);}}>
          <section role="dialog" aria-modal="true" className={`my-auto w-full max-w-md min-w-0 rounded-2xl border p-4 shadow-2xl sm:p-5 ${dark?'border-rose-500/30 bg-[#101827] text-slate-100':'border-slate-200 bg-white text-slate-900'}`}>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
              <Trash2 size={22}/>
            </div>
            <h2 className="text-lg font-black">{t.deleteTitle}</h2>
            <p className={`mt-2 text-sm ${muted}`}>{t.deleteHint}</p>
            <p className="mt-2 text-sm font-semibold">{deleteTarget.subject_name} {deleteTarget.subject_code ? `(${deleteTarget.subject_code})` : ''}</p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button disabled={deleting} onClick={()=>setDeleteTarget(null)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${dark?'border-slate-700 hover:bg-slate-800':'border-slate-200 hover:bg-slate-50'}`}>
                {t.cancel}
              </button>
              <button disabled={deleting} onClick={()=>void confirmDeleteSubject()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer">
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