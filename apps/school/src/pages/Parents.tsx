import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users, Search, Plus, X, Loader2, RefreshCw, UserRound, Phone, Mail,
  MapPin, BriefcaseBusiness, GraduationCap, Eye, Pencil, Trash2, AlertCircle,
  CheckCircle2, Building2, Link2, UserPlus, ChevronRight
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../contexts/appContext';
import { CustomLoader } from '../components/common/CustomLoader';
import { NetworkSensor } from '../components/common/NetworkSensor';
import { db } from '../offline/db';
import { addToSyncQueue, getPendingSyncItems } from '../offline/syncQueue';
import { syncNowWithRetry } from '../offline';

type Lang = 'en' | 'so' | 'am';
type Row = Record<string, any>;
type Parent = { id: string; school_id: string; user_id?: string | null; full_name: string; phone?: string | null; email?: string | null; occupation?: string | null; address?: string | null; created_at?: string | null };
type Student = { id: string; school_id: string; school_branch_id?: string | null; parent_id?: string | null; class_id?: string | null; class_name?: string | null; grade?: string | number | null; section?: string | null; admission_number?: string | null; first_name: string; second_name?: string | null; last_name: string; gender?: string | null; status?: string | null; phone?: string | null; email?: string | null; photo_url?: string | null; [key: string]: any };
type Branch = { id: string; branch_name?: string; branch_code?: string; [key: string]: any };
type SchoolClass = { id: string; class_name?: string; grade?: string | number; section?: string; [key: string]: any };
type Notice = { type: 'success' | 'error' | 'info'; text: string } | null;

const PROFILE_CACHE = 'maamulx_teacher_assignments_profile_v1';
const normalizeRole = (value: unknown) => String(value ?? '').trim().toLowerCase().replace(/[\_-]+/g, ' ').replace(/\s+/g, ' ');
const canonicalRole = (value: unknown) => {
  const role = normalizeRole(value);
  if (['owner', 'school owner', 'schoolowner', 'school admin', 'school administrator', 'super admin', 'superadmin'].includes(role)) return 'owner';
  if (['manager', 'school manager', 'branch manager', 'school branch manager'].includes(role)) return 'manager';
  if (['registrar', 'school registrar', 'admission registrar', 'admissions registrar'].includes(role)) return 'registrar';
  return role;
};
const fullStudentName = (s: Student) => [s.first_name, s.second_name, s.last_name].filter(Boolean).join(' ');
const capitalizeFirstLetter = (value: string) => value.replace(/(^|\s)(\S)/g, (_match, space, character) => `${space}${character.toUpperCase()}`);
const messageOf = (error: any) => error?.message || error?.details || error?.hint || String(error || 'Unknown error');
const browserOnline = () => typeof navigator === 'undefined' ? true : navigator.onLine;
const cachedRowData = (row: any) => row?.data ?? row;
const safeJson = (value: string | null) => { try { return value ? JSON.parse(value) : null; } catch { return null; } };

const words: Record<Lang, Record<string, string>> = {
  en: {
    title: 'Parent & Guardian Management', subtitle: 'Create parent records, connect them to students, and view every family profile.', add: 'Add Parent', search: 'Search parents, phone, email, or students…', parents: 'Parents', students: 'Linked students', withChildren: 'Parents with students', branches: 'Branches', name: 'Full name', phone: 'Phone number', email: 'Email address', occupation: 'Occupation', address: 'Address', linkedStudents: 'Link students', selectStudents: 'Select students to link', create: 'Create parent', update: 'Save changes', cancel: 'Cancel', details: 'Parent details', children: 'Linked students', noChildren: 'No students linked to this parent yet.', noParents: 'No parents found', noParentsHint: 'Create a parent and link their existing student records.', loading: 'Loading parents and students…', saving: 'Saving…', refresh: 'Refresh', view: 'View details', edit: 'Edit parent', delete: 'Delete parent', deleteTitle: 'Delete this parent?', deleteHint: 'A parent with linked students cannot be deleted. Unlink the students first.', confirmDelete: 'Delete parent', close: 'Close', required: 'Please enter the parent’s full name.', chooseStudent: 'Select at least one student to link.', successCreate: 'Parent created successfully.', successUpdate: 'Parent updated successfully.', successDelete: 'Parent deleted successfully.', loadError: 'Could not load parent records.', saveError: 'Could not save the parent.', linkError: 'Parent was saved, but student linking failed.', deleteError: 'Could not delete parent.', allBranches: 'All branches', branch: 'Branch', all: 'All', active: 'Active', inactive: 'Inactive', admission: 'Admission no.', status: 'Status', noResults: 'No results match your search.', noSchool: 'Your school could not be identified. Please sign in again or contact the administrator.', denied: 'Access restricted', deniedHint: 'Only School Owners, Managers, and Registrars can manage parent records.', studentsInBranch: 'Only students in your assigned branch are available.', noStudentsAvailable: 'No eligible students are available to link.', alreadyLinked: 'Linked to another parent', linked: 'Linked', notLinked: 'Not linked', studentCount: 'students', contact: 'Contact', scopeError: 'A school or branch scope is missing.', deleteLinked: 'This parent still has linked students. Reassign or unlink them before deleting.', linkNote: 'Students already linked to another parent are disabled here.',
  },
  so: {
    title: 'Maamulka Waalidiinta', subtitle: 'Samee diiwaanka waalidka, ku xidh ardayda, kana eeg faahfaahinta qoys kasta.', add: 'Ku dar Waalid', search: 'Raadi waalid, telefoon, iimayl ama arday…', parents: 'Waalidiin', students: 'Arday ku xiran', withChildren: 'Waalid leh arday', branches: 'Laamo', name: 'Magaca oo buuxa', phone: 'Telefoon', email: 'Iimayl', occupation: 'Shaqo', address: 'Cinwaan', linkedStudents: 'Ku xidh arday', selectStudents: 'Dooro ardayda la xiriirinayo', create: 'Samee waalid', update: 'Keydi isbeddelka', cancel: 'Jooji', details: 'Faahfaahinta waalidka', children: 'Ardayda ku xiran', noChildren: 'Waalidkan weli arday laguma xidhin.', noParents: 'Waalid lama helin', noParentsHint: 'Samee waalid kuna xidh diiwaanka ardaygiisa jira.', loading: 'Waalidiinta iyo ardayda waa la soo gelinayaa…', saving: 'Waa la keydinayaa…', refresh: 'Cusboonaysii', view: 'Eeg faahfaahin', edit: 'Wax ka beddel', delete: 'Tirtir waalid', deleteTitle: 'Ma tirtiraysaa waalidkan?', deleteHint: 'Waalid arday ku xiran leh lama tirtiri karo. Marka hore ka fur ardayda.', confirmDelete: 'Tirtir waalidka', close: 'Xir', required: 'Fadlan geli magaca waalidka.', chooseStudent: 'Fadlan dooro arday ugu yaraan hal ah.', successCreate: 'Waalidka si guul leh ayaa loo sameeyey.', successUpdate: 'Waalidka waa la cusboonaysiiyey.', successDelete: 'Waalidka waa la tirtiray.', loadError: 'Waalidiinta lama soo gelin karin.', saveError: 'Waalidka lama keydin karin.', linkError: 'Waalidka waa la keydiyey, balse ku xidhidda ardayda way fashilantay.', deleteError: 'Waalidka lama tirtiri karin.', allBranches: 'Dhammaan laamaha', branch: 'Laanta', all: 'Dhammaan', active: 'Shaqeynaya', inactive: 'Aan shaqaynayn', admission: 'Lambarka gelitaanka', status: 'Xaalad', noResults: 'Wax natiijo ah lama helin.', noSchool: 'Dugsigaaga lama aqoonsan. Dib u gal ama la xiriir maamulka.', denied: 'Gelitaanka waa xaddidan yahay', deniedHint: 'School Owner, Manager iyo Registrar ayaa maamuli kara waalidiinta.', studentsInBranch: 'Kaliya ardayda laanta laguu xilsaaray ayaa la heli karaa.', noStudentsAvailable: 'Arday ku habboon lama helin.', alreadyLinked: 'Waalid kale ayuu ku xiran yahay', linked: 'Ku xiran', notLinked: 'Ma xirna', studentCount: 'arday', contact: 'Xiriir', scopeError: 'School ama branch scope ayaa maqan.', deleteLinked: 'Waalidkan weli arday ayaa ku xiran. Ka fur ama u wareeji ardayda ka hor tirtirka.', linkNote: 'Arday horay waalid kale ugu xiran halkan lagama dooran karo.',
  },
  am: {
    title: 'የወላጆች አስተዳደር', subtitle: 'ወላጆችን ይመዝግቡ፣ ከተማሪዎቻቸው ጋር ያገናኙ፣ የቤተሰብ መረጃንም ይመልከቱ።', add: 'ወላጅ ጨምር', search: 'ወላጅ፣ ስልክ፣ ኢሜይል ወይም ተማሪ ፈልግ…', parents: 'ወላጆች', students: 'የተገናኙ ተማሪዎች', withChildren: 'ተማሪ ያላቸው ወላጆች', branches: 'ቅርንጫፎች', name: 'ሙሉ ስም', phone: 'ስልክ', email: 'ኢሜይል', occupation: 'ሥራ', address: 'አድራሻ', linkedStudents: 'ተማሪዎችን አገናኝ', selectStudents: 'የሚገናኙ ተማሪዎችን ይምረጡ', create: 'ወላጅ ፍጠር', update: 'ለውጦችን አስቀምጥ', cancel: 'ሰርዝ', details: 'የወላጅ ዝርዝር', children: 'የተገናኙ ተማሪዎች', noChildren: 'ከዚህ ወላጅ ጋር የተገናኘ ተማሪ የለም።', noParents: 'ወላጅ አልተገኘም', noParentsHint: 'ወላጅ ይመዝግቡና ከነባር የተማሪ መዝገብ ጋር ያገናኙ።', loading: 'ወላጆችና ተማሪዎች በመጫን ላይ…', saving: 'በማስቀመጥ ላይ…', refresh: 'አድስ', view: 'ዝርዝር ይመልከቱ', edit: 'ወላጅ አስተካክል', delete: 'ወላጅ ሰርዝ', deleteTitle: 'ይህን ወላጅ ይሰርዙ?', deleteHint: 'ከወላጁ ጋር ተማሪ ከተገናኘ መሰረዝ አይቻልም። መጀመሪያ ተማሪዎቹን ያላቅቁ።', confirmDelete: 'ወላጅ ሰርዝ', close: 'ዝጋ', required: 'እባክዎ ሙሉ ስም ያስገቡ።', chooseStudent: 'እባክዎ ቢያንስ አንድ ተማሪ ይምረጡ።', successCreate: 'ወላጁ በተሳካ ሁኔታ ተፈጥሯል።', successUpdate: 'ወላጁ ተዘምኗል።', successDelete: 'ወላጁ ተሰርዟል።', loadError: 'የወላጅ መረጃ መጫን አልተቻለም።', saveError: 'ወላጁን ማስቀመጥ አልተቻለም።', linkError: 'ወላጁ ተቀምጧል፣ ግን ተማሪዎችን ማገናኘት አልተሳካም።', deleteError: 'ወላጁን መሰረዝ አልተቻለም።', allBranches: 'ሁሉም ቅርንጫፎች', branch: 'ቅርንጫፍ', all: 'ሁሉም', active: 'ንቁ', inactive: 'ንቁ ያልሆነ', admission: 'የመግቢያ ቁጥር', status: 'ሁኔታ', noResults: 'ከፍለጋዎ ጋር የሚዛመድ ውጤት የለም።', noSchool: 'ትምህርት ቤትዎ አልተለየም። እንደገና ይግቡ።', denied: 'መዳረሻ ተገድቧል', deniedHint: 'የትምህርት ቤት ባለቤት፣ ማናጀርና ሬጅስትራር ብቻ ወላጆችን ማስተዳደር ይችላሉ።', studentsInBranch: 'በተመደበዎት ቅርንጫፍ ያሉ ተማሪዎች ብቻ ይታያሉ።', noStudentsAvailable: 'ሊገናኙ የሚችሉ ተማሪዎች አልተገኙም።', alreadyLinked: 'ከሌላ ወላጅ ጋር ተገናኝቷል', linked: 'ተገናኝቷል', notLinked: 'አልተገናኘም', studentCount: 'ተማሪዎች', contact: 'እውቂያ', scopeError: 'የትምህርት ቤት ወይም ቅርንጫፍ መረጃ የለም።', deleteLinked: 'ከዚህ ወላጅ ጋር ተማሪዎች ተገናኝተዋል። ከመሰረዝ በፊት ያላቅቋቸው።', linkNote: 'ከሌላ ወላጅ ጋር የተገናኙ ተማሪዎች እዚህ ሊመረጡ አይችሉም።',
  },
};

export default function Parents() {
  const { darkMode, language } = useApp();
  const lang: Lang = language === 'en' || language === 'am' ? language : 'so';
  const t = words[lang];
  const dark = darkMode;
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(browserOnline());
  const [pendingCount, setPendingCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [schoolId, setSchoolId] = useState('');
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState('');
  const [branchId, setBranchId] = useState('');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [schoolClasses, setSchoolClasses] = useState<SchoolClass[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailParent, setDetailParent] = useState<Parent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Parent | null>(null);
  const [editing, setEditing] = useState<Parent | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [pageError, setPageError] = useState('');
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', occupation: '', address: '' });
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [modalStudentSearch, setModalStudentSearch] = useState('');
  const [modalClassFilter, setModalClassFilter] = useState('all');

  const panel = dark ? 'border border-white/10 bg-[#111827]/85 text-slate-100 shadow-xl shadow-black/10' : 'border border-slate-200 bg-white text-slate-900 shadow-lg shadow-slate-200/60';
  const field = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 ${dark ? 'border-slate-700 bg-[#0B1120] text-slate-100 placeholder:text-slate-500' : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400'}`;
  const muted = dark ? 'text-slate-400' : 'text-slate-500';

  const updatePendingCount = useCallback(async () => {
    try {
      const items = await getPendingSyncItems();
      setPendingCount(items.filter((item: any) => item.entity === 'parents' && (!schoolId || item.schoolId === schoolId)).length);
    } catch (error) { console.warn('Could not read parent sync queue:', error); }
  }, [schoolId]);

  const loadCachedPage = useCallback(async () => {
    const cachedProfile = safeJson(typeof localStorage !== 'undefined' ? localStorage.getItem(PROFILE_CACHE) : null);
    const sid = String(cachedProfile?.school_id || cachedProfile?.business_school_id || cachedProfile?.schoolId || cachedProfile?.school?.id || '');
    const cachedRole = canonicalRole(cachedProfile?.role_name || cachedProfile?.role || cachedProfile?.role_key || cachedProfile?.user_role || '');
    const bid = String(cachedProfile?.school_branch_id || cachedProfile?.branch_id || cachedProfile?.branchId || '');
    if (!sid) { setPageError(t.noSchool); return false; }
    const [pc, sc, bc, cc] = await Promise.all([
      db.parents.where('school_id').equals(sid).toArray(),
      db.students.where('school_id').equals(sid).toArray(),
      db.branches.where('school_id').equals(sid).toArray(),
      db.classes.where('school_id').equals(sid).toArray(),
    ]);
    let studentRows = sc.map((row: any) => cachedRowData(row) as Student);
    if (cachedRole === 'manager' && bid) studentRows = studentRows.filter((row) => String(row.school_branch_id || row.branch_id || '') === bid);
    let parentRows = pc.map((row: any) => cachedRowData(row) as Parent);
    if (cachedRole === 'manager') {
      const linked = new Set(studentRows.map((row) => row.parent_id).filter(Boolean));
      parentRows = parentRows.filter((row) => linked.has(row.id));
    }
    setSchoolId(sid); setRole(cachedRole); setBranchId(bid);
    setUserId(String(cachedProfile?.authUserId || cachedProfile?.id || ''));
    setParents(parentRows); setStudents(studentRows);
    setBranches(bc.map((row: any) => cachedRowData(row) as Branch));
    setSchoolClasses(cc.map((row: any) => cachedRowData(row) as SchoolClass));
    setBranchFilter(cachedRole === 'manager' && bid ? bid : 'all');
    setPageError('');
    await updatePendingCount();
    return true;
  }, [t.noSchool, updatePendingCount]);

  const syncParentQueue = useCallback(async () => {
    if (!browserOnline()) return;
    const items = await db.syncQueue.where('entity').equals('parents').sortBy('createdAt');
    // Retry both pending and previously failed parent mutations when the
    // connection returns. Keep each parent's mutations in timestamp order.
    const blockedRecords = new Set<string>();
    for (const item of items as any[]) {
      const recordKey = String(item.recordId || '');
      if (!['pending', 'failed'].includes(item.status) || item.schoolId !== schoolId || item.id === undefined) continue;
      if (recordKey && blockedRecords.has(recordKey)) continue;
      try {
        await db.syncQueue.update(item.id, { status: 'syncing', updatedAt: new Date().toISOString() });
        const payload = item.payload || {};
        if (item.operation === 'create') {
          const { __student_ids = [], __previous_student_ids: _previous, ...parentPayload } = payload;
          const { error } = await supabase.from('parents').upsert(parentPayload, { onConflict: 'id' });
          if (error) throw error;
          for (const studentId of __student_ids as string[]) {
            const { error: linkError } = await supabase.from('students').update({ parent_id: item.recordId }).eq('id', studentId).eq('school_id', item.schoolId);
            if (linkError) throw linkError;
          }
        } else if (item.operation === 'update') {
          const { __student_ids = [], __previous_student_ids = [], ...parentPayload } = payload;
          const { error } = await supabase.from('parents').upsert(parentPayload, { onConflict: 'id' });
          if (error) throw error;
          const nextIds = new Set((__student_ids as string[]).map(String));
          for (const studentId of __previous_student_ids as string[]) {
            if (!nextIds.has(String(studentId))) {
              const { error: unlinkError } = await supabase.from('students').update({ parent_id: null }).eq('id', studentId).eq('school_id', item.schoolId).eq('parent_id', item.recordId);
              if (unlinkError) throw unlinkError;
            }
          }
          for (const studentId of nextIds) {
            const { error: linkError } = await supabase.from('students').update({ parent_id: item.recordId }).eq('id', studentId).eq('school_id', item.schoolId);
            if (linkError) throw linkError;
          }
        } else if (item.operation === 'delete') {
          const { error } = await supabase.from('parents').delete().eq('id', item.recordId).eq('school_id', item.schoolId);
          if (error) throw error;
        }
        await db.syncQueue.delete(item.id);
      } catch (error: any) {
        console.warn('Parent sync failed:', error);
        // Do not send a newer edit/delete for the same parent before an older
        // create/update has succeeded; this preserves mutation order on retry.
        if (recordKey) blockedRecords.add(recordKey);
        await db.syncQueue.update(item.id, { status: 'failed', attempts: (item.attempts || 0) + 1, error: messageOf(error), updatedAt: new Date().toISOString() });
      }
    }
    await updatePendingCount();
  }, [schoolId, updatePendingCount]);

  const loadPage = useCallback(async () => {
    setLoading(true); setPageError('');
    if (!browserOnline()) {
      setIsOnline(false);
      try { if (!(await loadCachedPage())) setPageError(t.loadError); }
      catch (error: any) { setPageError(`${t.loadError} ${messageOf(error)}`); }
      finally { setLoading(false); }
      return;
    }
    setIsOnline(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const authUser = sessionData.session?.user;
      if (!authUser) throw new Error('Your session has expired. Please sign in again.');

      // This project stores school staff profiles in public.users. The optional
      // public.profiles table does not exist in this database, so do not query it.
      const cachedProfile = (() => { try { return JSON.parse(localStorage.getItem(PROFILE_CACHE) || 'null'); } catch { return null; } })();
      const { data: userRow, error: userError } = await supabase
        .from('users')
        .select('id,school_id,school_branch_id,branch_id,business_id,role_id,name,email,phone,status,is_super_admin')
        .eq('id', authUser.id)
        .maybeSingle();
      if (userError) throw userError;
      const cachedForUser = cachedProfile?.authUserId === authUser.id ? cachedProfile : {};
      const merged: Row = { ...cachedForUser, ...(userRow || {}), id: authUser.id };
      if (!userRow && !Object.keys(cachedForUser).length) {
        throw new Error('Your user profile was not found in public.users. Please sign in again or ask the administrator to check your user record.');
      }
      const roleId = merged.role_id;
      let roleValue = merged.role_name || merged.role || merged.role_key || merged.user_role || '';
      if (roleId) {
        const roleResult = await supabase.from('roles').select('*').eq('id', roleId).maybeSingle();
        roleValue = roleResult.data?.name || roleResult.data?.role || roleResult.data?.title || roleValue;
      }
      const normalizedRole = canonicalRole(roleValue);
      const sid = String(merged.school_id || merged.business_school_id || merged.schoolId || merged.school?.id || '');
      const bid = String(merged.school_branch_id || merged.branch_id || merged.branchId || '');
      if (!sid || (normalizedRole === 'manager' && !bid)) throw new Error('SCHOOL_SCOPE_MISSING');
      setUserId(authUser.id); setSchoolId(sid); setRole(normalizedRole); setBranchId(bid);
      localStorage.setItem(PROFILE_CACHE, JSON.stringify({ ...merged, authUserId: authUser.id, role_name: roleValue }));

      // Load students inside the caller's database scope first. Search itself is
      // deliberately client-side (see visibleParents below) and never runs a query.
      const [studentResult, branchResult, classResult] = await Promise.all([
        // `students` has no class_id column. Class membership is stored in student_classes.
        (() => { let q = supabase.from('students').select('id,school_id,school_branch_id,parent_id,admission_number,first_name,second_name,last_name,gender,status,phone,email,photo_url').eq('school_id', sid).order('first_name'); if (normalizedRole === 'manager' && bid) q = q.eq('school_branch_id', bid); return q; })(),
        (() => { let q = supabase.from('school_branches').select('id,branch_name,branch_code').eq('school_id', sid).order('branch_name'); if (normalizedRole === 'manager' && bid) q = q.eq('id', bid); return q; })(),
        (() => { let q = supabase.from('classes').select('id,class_name,grade,section,school_branch_id,status').eq('school_id', sid).order('class_name'); if (normalizedRole === 'manager' && bid) q = q.eq('school_branch_id', bid); return q; })(),
      ]);
      if (studentResult.error) throw studentResult.error;
      if (branchResult.error && branchResult.error.code !== '42P01') console.warn('Could not load school branches:', branchResult.error);
      if (classResult.error) throw classResult.error;

      let studentRows = (studentResult.data || []) as Student[];
      const classRows = (classResult.data || []) as SchoolClass[];

      // Do not download every parent in the school for a branch manager and hide
      // other branches only in React. Restrict the parent query at the database API.
      let parentRows: Parent[] = [];
      if (normalizedRole === 'manager') {
        const parentIdsInBranch = [...new Set(studentRows.map(student => student.parent_id).filter(Boolean) as string[])];
        if (parentIdsInBranch.length) {
          const { data, error } = await supabase
            .from('parents')
            .select('id,school_id,user_id,full_name,phone,email,occupation,address,created_at')
            .eq('school_id', sid)
            .in('id', parentIdsInBranch)
            .order('created_at', { ascending: false });
          if (error) throw error;
          parentRows = (data || []) as Parent[];
        }
      } else {
        const { data, error } = await supabase
          .from('parents')
          .select('id,school_id,user_id,full_name,phone,email,occupation,address,created_at')
          .eq('school_id', sid)
          .order('created_at', { ascending: false });
        if (error) throw error;
        parentRows = (data || []) as Parent[];
      }
      const studentIds = studentRows.map(student => student.id);
      if (studentIds.length) {
        const { data: enrollmentRows, error: enrollmentError } = await supabase
          .from('student_classes')
          .select('student_id,class_id,status,school_branch_id,assigned_at,created_at')
          .in('student_id', studentIds)
          .in('status', ['active']);
        if (enrollmentError) throw enrollmentError;
        const activeClassByStudent = new Map<string, string>();
        // Prefer the most recently assigned active class when duplicate active rows exist.
        [...(enrollmentRows || [])]
          .sort((a: Row, b: Row) => String(b.assigned_at || b.created_at || '').localeCompare(String(a.assigned_at || a.created_at || '')))
          .forEach((enrollment: Row) => {
            if (!activeClassByStudent.has(enrollment.student_id)) activeClassByStudent.set(enrollment.student_id, enrollment.class_id);
          });
        studentRows = studentRows.map(student => {
          const classId = activeClassByStudent.get(student.id) || null;
          const classRow = classRows.find(cls => cls.id === classId);
          return { ...student, class_id: classId, class_name: classRow?.class_name, grade: classRow?.grade, section: classRow?.section };
        });
      }

      // parentRows is already restricted by school and, for managers, by linked branch students.
      setParents(parentRows); setStudents(studentRows); setBranches((branchResult.data || []) as Branch[]);
      setSchoolClasses(classRows);
      const cachedAt = new Date().toISOString();
      await Promise.all([
        db.parents.bulkPut(parentRows.map((row) => ({ id: row.id, school_id: sid, branch_id: null, data: row, created_at: row.created_at || cachedAt, updated_at: cachedAt, cached_at: cachedAt })) as any[]),
        db.students.bulkPut(studentRows.map((row) => ({ id: row.id, school_id: sid, branch_id: row.school_branch_id || null, first_name: row.first_name, last_name: row.last_name, admission_number: row.admission_number || '', data: row, updated_at: cachedAt, cached_at: cachedAt })) as any[]),
        db.branches.bulkPut(((branchResult.data || []) as Branch[]).map((row) => ({ id: row.id, school_id: sid, branch_name: row.branch_name || '', branch_code: row.branch_code || null, data: row, created_at: row.created_at || cachedAt, updated_at: cachedAt, cached_at: cachedAt })) as any[]),
        db.classes.bulkPut(classRows.map((row) => ({ id: row.id, school_id: sid, branch_id: row.school_branch_id || null, class_name: row.class_name || '', grade: row.grade ?? null, section: row.section || null, data: row, updated_at: cachedAt, cached_at: cachedAt })) as any[]),
      ]);
      await updatePendingCount();
      setBranchFilter(normalizedRole === 'manager' && bid ? bid : 'all');
    } catch (error: any) {
      console.error('Parent page load failed:', error);
      const loadedFromCache = await loadCachedPage().catch(() => false);
      if (!loadedFromCache) setPageError(error?.message === 'SCHOOL_SCOPE_MISSING' ? t.noSchool : `${t.loadError} ${messageOf(error)}`);
    } finally { setLoading(false); }
  }, [loadCachedPage, t.loadError, t.noSchool, updatePendingCount]);

  useEffect(() => { void loadPage(); }, [loadPage]);
  useEffect(() => {
    const onOffline = () => { setIsOnline(false); void loadCachedPage().finally(() => setLoading(false)); };
    const onOnline = () => {
      setIsOnline(true);
      void (async () => {
        setLoading(true);
        try { await syncParentQueue(); await syncNowWithRetry(1); await loadPage(); }
        catch (error) { console.warn('Parent reconnect failed:', error); }
        finally { setLoading(false); }
      })();
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => { window.removeEventListener('offline', onOffline); window.removeEventListener('online', onOnline); };
  }, [loadCachedPage, loadPage, syncParentQueue]);
  useEffect(() => {
    if (!modalOpen && !detailParent && !deleteTarget) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !saving && !deleting) { setModalOpen(false); setDetailParent(null); setDeleteTarget(null); } };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKey); };
  }, [modalOpen, detailParent, deleteTarget, saving, deleting]);

  const studentBranchName = (student: Student) => branches.find(b => b.id === student.school_branch_id)?.branch_name || '—';
  const studentClassName = (student: Student) => { const cls = schoolClasses.find(c => c.id === student.class_id); return cls ? [cls.class_name || (cls.grade != null ? `Grade ${cls.grade}` : ''), cls.section ? `Section ${cls.section}` : ''].filter(Boolean).join(' · ') : [student.class_name || (student.grade != null ? `Grade ${student.grade}` : ''), student.section ? `Section ${student.section}` : ''].filter(Boolean).join(' · ') || 'Unassigned class'; };
  const classOptions = useMemo(() => { const map = new Map<string, string>(); schoolClasses.forEach(c => map.set(c.id, [c.class_name || (c.grade != null ? `Grade ${c.grade}` : 'Class'), c.section ? `Section ${c.section}` : ''].filter(Boolean).join(' · '))); students.forEach(st => { if (st.class_id && !map.has(st.class_id)) map.set(st.class_id, studentClassName(st)); }); return [...map.entries()].sort((a,b) => a[1].localeCompare(b[1])); }, [schoolClasses, students]);
  const linkedStudents = (parentId: string) => students.filter(s => s.parent_id === parentId);
  const branchStudents = useMemo(() => {
    if (role === 'manager' && branchId) return students.filter(s => s.school_branch_id === branchId);
    if (branchFilter !== 'all') return students.filter(s => s.school_branch_id === branchFilter);
    return students;
  }, [students, role, branchId, branchFilter]);
  const visibleParents = useMemo(() => {
    let rows = parents;
    if (branchFilter !== 'all') {
      const allowed = new Set(students.filter(s => s.school_branch_id === branchFilter).map(s => s.parent_id).filter(Boolean));
      rows = rows.filter(p => allowed.has(p.id));
    }
    // Local in-memory filter only: never call Supabase from the search input.
    const needle = search.trim().toLowerCase();
    if (needle) rows = rows.filter(p => {
      const children = linkedStudents(p.id);
      return [p.full_name, p.phone, p.email, p.occupation, p.address, ...children.flatMap(s => [fullStudentName(s), s.admission_number])].some(v => String(v || '').toLowerCase().includes(needle));
    });
    return rows;
  }, [parents, students, branchFilter, search]);
  const totalLinkedStudents = useMemo(() => new Set(parents.flatMap(p => linkedStudents(p.id).map(s => s.id))).size, [parents, students]);
  const parentsWithChildren = useMemo(() => parents.filter(p => linkedStudents(p.id).length > 0).length, [parents, students]);

  const openCreate = () => { setEditing(null); setForm({ full_name: '', phone: '', email: '', occupation: '', address: '' }); setSelectedStudentIds([]); setModalStudentSearch(''); setModalClassFilter('all'); setNotice(null); setModalOpen(true); };
  const openEdit = (parent: Parent) => { setEditing(parent); setForm({ full_name: capitalizeFirstLetter(parent.full_name || ''), phone: parent.phone || '', email: parent.email || '', occupation: parent.occupation || '', address: parent.address || '' }); setSelectedStudentIds(linkedStudents(parent.id).map(s => s.id)); setModalStudentSearch(''); setModalClassFilter('all'); setDetailParent(null); setNotice(null); setModalOpen(true); };
  const toggleStudent = (studentId: string, checked: boolean) => setSelectedStudentIds(prev => checked ? [...new Set([...prev, studentId])] : prev.filter(id => id !== studentId));

  const saveParent = async (event: React.FormEvent) => {
    event.preventDefault(); setNotice(null);
    if (!form.full_name.trim()) { setNotice({ type: 'error', text: t.required }); return; }
    if (!schoolId || !userId) { setNotice({ type: 'error', text: t.scopeError }); return; }
    if (saving) return;
    setSaving(true);
    try {
      const timestamp = new Date().toISOString();
      const parentId = editing?.id || crypto.randomUUID();
      const payload: Parent = {
        id: parentId, school_id: schoolId, user_id: editing?.user_id || userId,
        full_name: capitalizeFirstLetter(form.full_name.trim()), phone: form.phone.trim() || null,
        email: form.email.trim() || null, occupation: form.occupation.trim() || null,
        address: form.address.trim() || null, created_at: editing?.created_at || timestamp,
      };
      const currentIds = editing ? linkedStudents(editing.id).map((student) => student.id) : [];
      const selectedIds = Array.from(new Set(selectedStudentIds));
      const toLink = selectedIds.filter((id) => !currentIds.includes(id));
      for (const id of toLink) {
        const student = students.find((row) => row.id === id);
        if (!student || (role === 'manager' && branchId && student.school_branch_id !== branchId)) throw new Error(t.studentsInBranch);
        if (student.parent_id && student.parent_id !== editing?.id) throw new Error(t.alreadyLinked);
      }

      if (browserOnline()) {
        if (editing) {
          const { error } = await supabase.from('parents').update({
            full_name: payload.full_name, phone: payload.phone, email: payload.email,
            occupation: payload.occupation, address: payload.address,
          }).eq('id', parentId).eq('school_id', schoolId);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('parents').insert(payload);
          if (error) throw error;
        }
        const toUnlink = currentIds.filter((id) => !selectedIds.includes(id));
        if (toUnlink.length) {
          const { error } = await supabase.from('students').update({ parent_id: null }).eq('school_id', schoolId).in('id', toUnlink);
          if (error) throw new Error(`${t.linkError} ${messageOf(error)}`);
        }
        if (toLink.length) {
          let q = supabase.from('students').update({ parent_id: parentId }).eq('school_id', schoolId).in('id', toLink).is('parent_id', null);
          if (role === 'manager' && branchId) q = q.eq('school_branch_id', branchId);
          const { data, error } = await q.select('id');
          if (error) throw new Error(`${t.linkError} ${messageOf(error)}`);
          if ((data || []).length !== toLink.length) throw new Error(`${t.linkError} ${t.alreadyLinked}`);
        }
      } else {
        await db.parents.put({ id: parentId, school_id: schoolId, branch_id: null, data: payload, created_at: payload.created_at || timestamp, updated_at: timestamp, cached_at: timestamp } as any);
        await addToSyncQueue({
          entity: 'parents', recordId: parentId, schoolId, branchId: branchId || null,
          operation: editing ? 'update' : 'create', status: 'pending', attempts: 0,
          createdAt: timestamp, updatedAt: timestamp,
          payload: { ...payload, __student_ids: selectedIds, __previous_student_ids: currentIds },
        } as any);
        const changedStudents = students.map((student) => {
          if (selectedIds.includes(student.id)) return { ...student, parent_id: parentId };
          if (currentIds.includes(student.id) && !selectedIds.includes(student.id)) return { ...student, parent_id: null };
          return student;
        });
        setStudents(changedStudents);
        await db.students.bulkPut(changedStudents.map((row) => ({ id: row.id, school_id: row.school_id, branch_id: row.school_branch_id || null, first_name: row.first_name, last_name: row.last_name, admission_number: row.admission_number || '', data: row, updated_at: timestamp, cached_at: timestamp })) as any[]);
      }

      const nextParents = editing ? parents.map((row) => row.id === parentId ? payload : row) : [payload, ...parents];
      setParents(nextParents);
      setNotice({ type: 'success', text: browserOnline() ? (editing ? t.successUpdate : t.successCreate) : `${editing ? t.successUpdate : t.successCreate} (offline — pending sync)` });
      setModalOpen(false); setEditing(null);
      if (browserOnline()) await loadPage(); else await updatePendingCount();
    } catch (error: any) {
      console.error('Parent save failed:', error);
      setNotice({ type: 'error', text: `${t.saveError} ${messageOf(error)}` });
    } finally { setSaving(false); }
  };

  const deleteParent = async () => {
    if (!deleteTarget || !schoolId) return;
    setDeleting(true); setNotice(null);
    try {
      if (linkedStudents(deleteTarget.id).length) { setNotice({ type: 'error', text: t.deleteLinked }); setDeleteTarget(null); return; }
      if (browserOnline()) {
        const { error } = await supabase.from('parents').delete().eq('id', deleteTarget.id).eq('school_id', schoolId);
        if (error) throw error;
      } else {
        const timestamp = new Date().toISOString();
        await db.parents.delete(deleteTarget.id);
        await addToSyncQueue({
          entity: 'parents', recordId: deleteTarget.id, schoolId, branchId: branchId || null,
          operation: 'delete', status: 'pending', attempts: 0,
          createdAt: timestamp, updatedAt: timestamp, payload: { id: deleteTarget.id, school_id: schoolId },
        } as any);
      }
      setParents((previous) => previous.filter((row) => row.id !== deleteTarget.id));
      setDeleteTarget(null);
      setNotice({ type: 'success', text: browserOnline() ? t.successDelete : `${t.successDelete} (offline — pending sync)` });
      if (browserOnline()) await loadPage(); else await updatePendingCount();
    } catch (error: any) {
      console.error('Parent delete failed:', error);
      setNotice({ type: 'error', text: `${t.deleteError} ${messageOf(error)}` });
    } finally { setDeleting(false); }
  };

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

        <div
          className={`relative overflow-hidden rounded-3xl border p-4 shadow-sm sm:p-6 ${
            dark
              ? 'border-blue-500/30 bg-gradient-to-r from-blue-950/40 via-[#0B1120] to-[#0B1120]'
              : 'border-blue-200 bg-sky-50'
          }`}
        >
          <div className="animate-pulse space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex-1 space-y-3">
                <div className={`h-3 w-32 rounded-full ${skeletonLine}`} />
                <div className={`h-8 w-64 max-w-full rounded-xl ${skeletonLine}`} />
                <div className={`h-4 w-80 max-w-full rounded-lg ${skeletonSoft}`} />
              </div>

              <div className="flex gap-2">
                <div className={`h-10 w-28 rounded-xl ${skeletonLine}`} />
                <div className={`h-10 w-32 rounded-xl ${skeletonLine}`} />
              </div>
            </div>

            {/* Statistics cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className={`rounded-2xl border p-4 sm:p-5 ${skeletonCard}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className={`h-4 w-28 rounded-lg ${skeletonLine}`} />
                    <div className={`h-10 w-10 rounded-xl ${skeletonLine}`} />
                  </div>
                  <div className={`mt-4 h-8 w-20 rounded-lg ${skeletonLine}`} />
                </div>
              ))}
            </div>

            {/* Search and filters */}
            <div className={`rounded-2xl border p-4 ${skeletonCard}`}>
              <div className="flex flex-col gap-3 md:flex-row">
                <div className={`h-11 flex-1 rounded-xl ${skeletonLine}`} />
                <div className={`h-11 w-full rounded-xl md:w-60 ${skeletonLine}`} />
                <div className={`h-5 w-16 self-center rounded-lg ${skeletonSoft}`} />
              </div>
            </div>

            {/* Parents table */}
            <div className={`overflow-hidden rounded-2xl border ${skeletonCard}`}>
              <div
                className={`grid grid-cols-2 gap-4 p-4 sm:grid-cols-5 ${
                  dark ? 'bg-white/[0.035]' : 'bg-slate-50'
                }`}
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className={`h-3 rounded-full ${skeletonLine} ${
                      index > 1 ? 'hidden sm:block' : ''
                    }`}
                  />
                ))}
              </div>

              <div className={`divide-y ${dark ? 'divide-white/[0.07]' : 'divide-slate-100'}`}>
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-2 items-center gap-4 p-4 sm:grid-cols-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className={`h-10 w-10 shrink-0 rounded-xl ${skeletonLine}`} />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className={`h-3 w-28 max-w-full rounded-lg ${skeletonLine}`} />
                        <div className={`h-3 w-36 max-w-full rounded-lg ${skeletonSoft}`} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className={`h-3 w-24 max-w-full rounded-lg ${skeletonLine}`} />
                      <div className={`h-3 w-28 max-w-full rounded-lg ${skeletonSoft}`} />
                    </div>

                    <div className={`hidden h-3 w-24 rounded-lg sm:block ${skeletonLine}`} />

                    <div className="hidden flex-wrap gap-2 sm:flex">
                      <div className={`h-6 w-16 rounded-lg ${skeletonLine}`} />
                      <div className={`h-6 w-16 rounded-lg ${skeletonSoft}`} />
                    </div>

                    <div className="flex justify-end gap-2">
                      <div className={`h-8 w-8 rounded-lg ${skeletonLine}`} />
                      <div className={`h-8 w-8 rounded-lg ${skeletonLine}`} />
                      <div className={`h-8 w-8 rounded-lg ${skeletonLine}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (pageError && !schoolId) return <div className={`m-4 rounded-2xl border p-6 ${panel}`}><div className="flex items-start gap-3"><AlertCircle className="mt-1 text-rose-500"/><div><h2 className="font-bold">{t.loadError}</h2><p className={`mt-2 text-sm ${muted}`}>{pageError}</p><button onClick={() => void loadPage()} className="mt-4 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white">{t.refresh}</button></div></div></div>;
  if (!['owner', 'manager', 'registrar'].includes(role)) return <div className={`m-4 rounded-2xl border p-8 text-center ${panel}`}><ShieldIcon /><h2 className="mt-4 text-xl font-bold">{t.denied}</h2><p className={`mt-2 text-sm ${muted}`}>{t.deniedHint}</p></div>;

  return <div className={`parents-ui min-h-screen w-full ${dark ? 'bg-[#0B0F19] text-white' : 'bg-[#F8FAFC] text-slate-900'}`}>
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
 <div className={`w-full max-w-none p-6 sm:p-8 rounded-3xl border shadow-sm relative overflow-hidden ${
  darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
}`}>
   <div className="relative z-10 space-y-6">
    <div className="flex flex-col gap-3.5 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
  <div className="flex min-w-0 items-start gap-3 sm:items-center">
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border sm:h-12 sm:w-12 sm:rounded-2xl ${
        dark
          ? "border-blue-400/20 bg-blue-500/10"
          : "border-blue-100 bg-blue-50"
      }`}
    >
      <Users className="h-5 w-5 text-blue-500 sm:h-6 sm:w-6" />
    </div>

    <div className="min-w-0 flex-1">
      <h1 className="truncate text-xl font-black tracking-tight sm:text-3xl">
        {t.title}
      </h1>

      <p className={`mt-0.5 line-clamp-2 text-xs sm:mt-1 sm:text-sm ${muted}`}>
        {t.subtitle}
      </p>
    </div>
  </div>

  <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
    <button
      type="button"
      onClick={() => void loadPage()}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition sm:h-11 sm:px-3.5 sm:text-sm ${
        dark
          ? "border-slate-700 bg-slate-900 hover:bg-slate-800"
          : "border-slate-200 bg-white hover:bg-slate-50"
      }`}
    >
      <RefreshCw size={16} className="shrink-0" />
      <span className="truncate">{t.refresh}</span>
    </button>

    <button
      type="button"
      onClick={openCreate}
      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 sm:h-11 sm:px-5 sm:text-sm"
    >
      <Plus size={17} className="shrink-0" />
      <span className="truncate">{t.add}</span>
    </button>
  </div>
</div>

    {notice && <div role="status" className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${notice.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500' : notice.type === 'error' ? 'border-rose-500/30 bg-rose-500/10 text-rose-500' : 'border-sky-500/30 bg-sky-500/10 text-sky-500'}`}>{notice.type === 'success' ? <CheckCircle2 size={18}/> : <AlertCircle size={18}/>}<span>{notice.text}</span><button className="ml-auto" onClick={() => setNotice(null)} aria-label={t.close}><X size={16}/></button></div>}
    {pageError && schoolId && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">{pageError}</div>}

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard dark={dark} label={t.parents} value={parents.length} icon={<Users size={19}/>} tint="sky"/>
      <StatCard dark={dark} label={t.students} value={totalLinkedStudents} icon={<GraduationCap size={20}/>} tint="blue"/>
      <StatCard dark={dark} label={t.withChildren} value={parentsWithChildren} icon={<UserPlus size={19}/>} tint="violet"/>
      <StatCard dark={dark} label={t.branches} value={branches.length} icon={<Building2 size={19}/>} tint="cyan"/>
    </div>

    <div className={`rounded-2xl p-3 sm:p-4 ${panel}`}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative min-w-0 flex-1"><Search size={17} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t.search} className={`${field} pl-10`}/></div>
        {branches.length > 0 && (role === 'manager' ? (
          <div className="relative md:w-60">
            <Building2 size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}/>
            <select
              aria-label={t.branch}
              value={branchId && branches.some(b => b.id === branchId) ? branchId : branchFilter}
              onChange={e => setBranchFilter(e.target.value)}
              className={`${field} pl-9`}
            >
              {branches.filter(b => b.id === branchId).map(b => (
                <option key={b.id} value={b.id}>{b.branch_name || b.branch_code || b.id}</option>
              ))}
              {!branches.some(b => b.id === branchId) && branchId && <option value={branchId}>{branchId}</option>}
            </select>
          </div>
        ) : (
          <div className="relative md:w-60">
            <Building2 size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}/>
            <select value={branchFilter} onChange={e => setBranchFilter(e.target.value)} className={`${field} pl-9`}>
              <option value="all">{t.allBranches}</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.branch_name || b.branch_code || b.id}</option>)}
            </select>
          </div>
        ))}
        <div className={`text-sm ${muted}`}>{visibleParents.length} / {parents.length}</div>
      </div>
    </div>

    <div className={`overflow-hidden rounded-2xl ${panel}`}>
      {/* MOBILE PARENT CARDS */}
      <div className="grid grid-cols-1 gap-3 p-3 sm:hidden">
        {visibleParents.map(parent => {
          const children = linkedStudents(parent.id).filter(s => branchFilter === 'all' || s.school_branch_id === branchFilter);
          return (
            <article
              key={parent.id}
              className={`min-w-0 rounded-xl border p-3 ${dark ? 'border-white/10 bg-slate-900/60' : 'border-slate-200 bg-white'}`}
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500">
                  <UserRound size={19}/>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-sm font-bold leading-5">{parent.full_name}</h3>
                  <p className={`mt-1 break-all text-xs ${muted}`}>{parent.email || '—'}</p>
                </div>
                <span className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-bold ${dark ? 'bg-sky-500/10 text-sky-300' : 'bg-sky-50 text-sky-700'}`}>
                  {children.length} {t.studentCount}
                </span>
              </div>

              <div className={`mt-3 grid grid-cols-1 gap-2 border-t pt-3 text-xs ${dark ? 'border-white/10' : 'border-slate-100'}`}>
                <div className="flex min-w-0 items-center gap-2">
                  <Phone size={14} className={`shrink-0 ${muted}`}/>
                  <span className="break-all">{parent.phone || '—'}</span>
                </div>
                <div className="flex min-w-0 items-center gap-2">
                  <BriefcaseBusiness size={14} className={`shrink-0 ${muted}`}/>
                  <span className="break-words">{parent.occupation || '—'}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {children.length ? children.slice(0, 3).map(student => (
                  <span key={student.id} className={`inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${dark ? 'bg-sky-500/10 text-sky-300' : 'bg-sky-50 text-sky-700'}`}>
                    <GraduationCap size={12} className="shrink-0"/>
                    <span className="break-words">{fullStudentName(student)}</span>
                  </span>
                )) : <span className={`text-xs ${muted}`}>0 {t.studentCount}</span>}
                {children.length > 3 && <span className={`rounded-lg px-2 py-1 text-[11px] ${dark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>+{children.length - 3}</span>}
              </div>

              <div className={`mt-3 flex items-center justify-end gap-2 border-t pt-2 ${dark ? 'border-white/10' : 'border-slate-100'}`}>
                <button onClick={() => setDetailParent(parent)} title={t.view} aria-label={t.view} className={`rounded-lg p-2.5 ${dark ? 'text-sky-300 hover:bg-sky-500/10' : 'text-sky-700 hover:bg-sky-50'}`}><Eye size={17}/></button>
                <button onClick={() => openEdit(parent)} title={t.edit} aria-label={t.edit} className={`rounded-lg p-2.5 ${dark ? 'text-amber-300 hover:bg-amber-500/10' : 'text-amber-600 hover:bg-amber-50'}`}><Pencil size={16}/></button>
                <button onClick={() => setDeleteTarget(parent)} title={t.delete} aria-label={t.delete} className="rounded-lg p-2.5 text-rose-500 hover:bg-rose-500/10"><Trash2 size={16}/></button>
              </div>
            </article>
          );
        })}
        {!visibleParents.length && (
          <div className="px-4 py-12 text-center">
            <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}><Users className={muted}/></div>
            <p className="font-semibold">{search ? t.noResults : t.noParents}</p>
            <p className={`mt-1 text-sm ${muted}`}>{t.noParentsHint}</p>
          </div>
        )}
      </div>

      {/* ORIGINAL DESKTOP TABLE — PRESERVED */}
      <div className="hidden overflow-x-auto sm:block"><table className="w-full min-w-[760px] text-left text-sm"><thead className={dark ? 'bg-white/[0.035] text-slate-400' : 'bg-slate-50 text-slate-500'}><tr>{[t.name,t.contact,t.occupation,t.children,t.actions].map(h=><th key={h} className="px-4 py-3.5 text-xs font-bold uppercase tracking-wider">{h}</th>)}</tr></thead>
      <tbody className={`divide-y ${dark ? 'divide-white/[0.07]' : 'divide-slate-100'}`}>
        {visibleParents.map(parent => { const children = linkedStudents(parent.id).filter(s => branchFilter === 'all' || s.school_branch_id === branchFilter); return <tr key={parent.id} className={dark ? 'transition hover:bg-white/[0.025]' : 'transition hover:bg-sky-50/50'}>
          <td className="px-4 py-4"><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500"><UserRound size={19}/></div><div className="min-w-0"><div className="font-bold">{parent.full_name}</div><div className={`mt-0.5 text-xs ${muted}`}>{parent.email || '—'}</div></div></div></td>
          <td className="px-4 py-4"><div className="flex items-center gap-2"><Phone size={14} className={muted}/>{parent.phone || '—'}</div><div className={`mt-1 flex items-center gap-2 text-xs ${muted}`}><Mail size={13}/>{parent.email || '—'}</div></td>
          <td className={`px-4 py-4 ${muted}`}>{parent.occupation || '—'}</td>
          <td className="px-4 py-4"><div className="flex flex-wrap gap-1.5">{children.length ? children.slice(0,2).map(s=><span key={s.id} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${dark ? 'bg-sky-500/10 text-sky-300' : 'bg-sky-50 text-sky-700'}`}><GraduationCap size={13}/>{fullStudentName(s)}</span>) : <span className={`text-xs ${muted}`}>0 {t.studentCount}</span>}{children.length > 2 && <span className={`rounded-lg px-2 py-1 text-xs ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>+{children.length - 2}</span>}</div></td>
          <td className="px-4 py-4"><div className="flex items-center gap-1.5"><button onClick={() => setDetailParent(parent)} title={t.view} className={`rounded-lg p-2 ${dark ? 'text-sky-300 hover:bg-sky-500/10' : 'text-sky-700 hover:bg-sky-50'}`}><Eye size={17}/></button><button onClick={() => openEdit(parent)} title={t.edit} className={`rounded-lg p-2 ${dark ? 'text-amber-300 hover:bg-amber-500/10' : 'text-amber-600 hover:bg-amber-50'}`}><Pencil size={16}/></button><button onClick={() => setDeleteTarget(parent)} title={t.delete} className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"><Trash2 size={16}/></button></div></td>
        </tr>; })}
        {!visibleParents.length && <tr><td colSpan={5} className="px-4 py-14 text-center"><div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}><Users className={muted}/></div><p className="font-semibold">{search ? t.noResults : t.noParents}</p><p className={`mt-1 text-sm ${muted}`}>{t.noParentsHint}</p></td></tr>}
      </tbody></table></div>
    </div>
    </div>
    </div>


{modalOpen &&
  createPortal(
    <div
      className="fixed inset-0 z-[40] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) {
          setModalOpen(false);
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="parent-modal-title"
        className={`relative flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border sm:rounded-3xl ${
          dark
            ? "border-blue-500/30 bg-[#101827] text-slate-100 shadow-[0_0_0_1px_rgba(56,189,248,0.15),0_0_25px_rgba(14,165,233,0.22),0_20px_60px_rgba(2,132,199,0.18)]"
            : "border-slate-200 bg-white text-slate-900 shadow-[0_12px_35px_rgba(15,23,42,0.16),0_4px_12px_rgba(15,23,42,0.08)]"
        }`}
      >
        {/* FIXED HEADER */}
        <div
          className={`sticky top-0 z-20 flex shrink-0 items-start justify-between gap-3 border-b px-4 py-4 sm:px-6 ${
            dark
              ? "border-sky-400/20 bg-[#101827] shadow-[0_4px_15px_rgba(2,132,199,0.06)]"
              : "border-slate-200 bg-white shadow-sm"
          }`}
        >
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-500">
              <UserPlus size={15} />
              {t.title}
            </div>

            <h2
              id="parent-modal-title"
              className="text-xl font-black"
            >
              {editing ? t.edit : t.add}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(false)}
            disabled={saving}
            className={`shrink-0 rounded-xl p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              dark
                ? "text-slate-300 hover:bg-sky-500/10 hover:text-sky-300"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
            aria-label={t.close}
          >
            <X size={19} />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <form
          onSubmit={saveParent}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`${t.name} *`}>
                <input
                  required
                  maxLength={160}
                  value={form.full_name}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      full_name: capitalizeFirstLetter(e.target.value),
                    }))
                  }
                  className={field}
                  placeholder={t.name}
                />
              </Field>

              <Field label={t.phone}>
                <input
                  type="tel"
                  maxLength={40}
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      phone: e.target.value,
                    }))
                  }
                  className={field}
                  placeholder="+251…"
                />
              </Field>

              <Field label={t.email}>
                <input
                  type="email"
                  maxLength={160}
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      email: e.target.value,
                    }))
                  }
                  className={field}
                  placeholder="parent@example.com"
                />
              </Field>

              <Field label={t.occupation}>
                <input
                  maxLength={120}
                  value={form.occupation}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      occupation: e.target.value,
                    }))
                  }
                  className={field}
                  placeholder={t.occupation}
                />
              </Field>

              <div className="sm:col-span-2">
                <Field label={t.address}>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={form.address}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        address: e.target.value,
                      }))
                    }
                    className={field}
                    placeholder={t.address}
                  />
                </Field>
              </div>
            </div>

            {/* LINKED STUDENTS */}
            <div
              className={`rounded-2xl border p-3 sm:p-4 ${
                dark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="mb-1 flex items-center gap-2 font-bold">
                <Link2 size={17} className="text-sky-500" />
                {t.linkedStudents}
              </div>

              <p className={`mb-3 text-xs ${muted}`}>
                {role === "manager"
                  ? t.studentsInBranch
                  : t.linkNote}
              </p>

              <div className="mb-3 grid gap-2 sm:grid-cols-2">
                <input
                  value={modalStudentSearch}
                  onChange={(e) =>
                    setModalStudentSearch(e.target.value)
                  }
                  className={field}
                  placeholder={t.search}
                />

                <select
                  aria-label="Filter students by class"
                  value={modalClassFilter}
                  onChange={(e) =>
                    setModalClassFilter(e.target.value)
                  }
                  className={field}
                >
                  <option value="all">All classes</option>

                  {classOptions.map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="max-h-64 space-y-2 overflow-y-auto overscroll-contain pr-1">
                {branchStudents
                  .filter(
                    (s) =>
                      (modalClassFilter === "all" ||
                        s.class_id === modalClassFilter) &&
                      (!modalStudentSearch.trim() ||
                        `${fullStudentName(s)} ${
                          s.admission_number || ""
                        }`
                          .toLowerCase()
                          .includes(
                            modalStudentSearch.trim().toLowerCase()
                          ))
                  )
                  .map((student) => {
                    const currentParent =
                      student.parent_id &&
                      student.parent_id !== editing?.id;

                    const checked = selectedStudentIds.includes(
                      student.id
                    );

                    return (
                      <label
                        key={student.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                          checked
                            ? "border-sky-500/50 bg-sky-500/5"
                            : dark
                              ? "border-slate-700 hover:border-slate-600"
                              : "border-slate-200 hover:border-sky-300"
                        } ${
                          currentParent
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 accent-sky-500"
                          checked={checked}
                          disabled={!!currentParent || saving}
                          onChange={(e) =>
                            toggleStudent(
                              student.id,
                              e.target.checked
                            )
                          }
                        />

                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">
                            {fullStudentName(student)}
                          </span>

                          <span
                            className={`mt-0.5 block text-xs ${muted}`}
                          >
                            {student.admission_number || "—"} ·{" "}
                            {studentClassName(student)} ·{" "}
                            {studentBranchName(student)} ·{" "}
                            {student.status || "active"}
                          </span>

                          {currentParent && (
                            <span className="mt-1 block text-xs text-amber-500">
                              {t.alreadyLinked}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}

                {!branchStudents.length && (
                  <p
                    className={`py-6 text-center text-sm ${muted}`}
                  >
                    {t.noStudentsAvailable}
                  </p>
                )}

                {branchStudents.length > 0 &&
                  !branchStudents.some(
                    (s) =>
                      (modalClassFilter === "all" ||
                        s.class_id === modalClassFilter) &&
                      (!modalStudentSearch.trim() ||
                        `${fullStudentName(s)} ${
                          s.admission_number || ""
                        }`
                          .toLowerCase()
                          .includes(
                            modalStudentSearch.trim().toLowerCase()
                          ))
                  ) && (
                    <p
                      className={`py-6 text-center text-sm ${muted}`}
                    >
                      No students match this class or search.
                    </p>
                  )}
              </div>
            </div>

            {notice && (
              <div
                role="status"
                className={`rounded-xl px-3 py-2 text-sm ${
                  notice.type === "error"
                    ? "bg-rose-500/10 text-rose-500"
                    : "bg-emerald-500/10 text-emerald-500"
                }`}
              >
                {notice.text}
              </div>
            )}
          </div>

          {/* FIXED FOOTER */}
          <div
            className={`sticky bottom-0 z-20 flex shrink-0 flex-col-reverse gap-2 border-t px-4 py-4 sm:flex-row sm:justify-end sm:px-6 ${
              dark
                ? "border-sky-400/20 bg-[#101827] shadow-[0_-4px_15px_rgba(2,132,199,0.06)]"
                : "border-slate-200 bg-white shadow-[0_-4px_12px_rgba(15,23,42,0.04)]"
            }`}
          >
            <button
              type="button"
              disabled={saving}
              onClick={() => setModalOpen(false)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                dark
                  ? "border-slate-700 hover:bg-white/5"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t.cancel}
            </button>

            <button
              type="submit"
              disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60">
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <CheckCircle2 size={16} />
              )}

              {saving
                ? t.saving
                : editing
                  ? t.update
                  : t.create}
            </button>
          </div>
        </form>
      </section>
    </div>,
    document.body
  )}

    {detailParent && createPortal(<div className="fixed inset-0 z-[40] flex items-start justify-center overflow-y-auto bg-slate-950/70 p-3 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={e=>{if(e.target===e.currentTarget)setDetailParent(null);}}><section role="dialog" aria-modal="true" className={`my-auto max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-4 shadow-2xl sm:rounded-3xl sm:p-6 ${dark?'border-sky-500/30 bg-[#101827] text-slate-100':'border-slate-200 bg-white text-slate-900'}`}><div className="mb-5 flex items-start justify-between"><div><div className="mb-1 text-xs font-bold uppercase tracking-widest text-sky-500">{t.details}</div><h2 className="text-2xl font-black">{detailParent.full_name}</h2></div><button onClick={()=>setDetailParent(null)} className="rounded-xl p-2 hover:bg-slate-500/10" aria-label={t.close}><X size={19}/></button></div>
      <div className="grid gap-3 sm:grid-cols-2">{[[Phone,t.phone,detailParent.phone],[Mail,t.email,detailParent.email],[BriefcaseBusiness,t.occupation,detailParent.occupation],[MapPin,t.address,detailParent.address]].map(([Icon,label,value]:any,i)=><div key={i} className={`rounded-xl border p-3 ${dark?'border-slate-700 bg-slate-900/40':'border-slate-200 bg-slate-50'}`}><div className={`mb-1 flex items-center gap-2 text-xs ${muted}`}><Icon size={14}/>{label}</div><div className="break-words text-sm font-semibold">{value||'—'}</div></div>)}</div>
      <div className="mt-6"><div className="mb-3 flex items-center justify-between"><h3 className="font-bold">{t.children}</h3><span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-xs font-bold text-sky-500">{linkedStudents(detailParent.id).length}</span></div><div className="space-y-2">{linkedStudents(detailParent.id).map(student=><div key={student.id} className={`flex items-center gap-3 rounded-xl border p-3 ${dark?'border-slate-700':'border-slate-200'}`}><div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sky-500/10 text-sky-500">{student.photo_url?<img src={student.photo_url} alt="" className="h-full w-full object-cover"/>:<GraduationCap size={20}/>}</div><div className="min-w-0 flex-1"><div className="font-semibold">{fullStudentName(student)}</div><div className={`mt-0.5 text-xs ${muted}`}>{t.admission}: {student.admission_number||'—'} · {studentBranchName(student)}</div></div><span className={`rounded-full px-2 py-1 text-xs font-semibold ${student.status==='active'?'bg-emerald-500/10 text-emerald-500':'bg-slate-500/10 text-slate-500'}`}>{student.status||t.active}</span><ChevronRight size={16} className={muted}/></div>)}{!linkedStudents(detailParent.id).length&&<div className={`rounded-xl border border-dashed p-6 text-center text-sm ${muted}`}>{t.noChildren}</div>}</div></div>
      <button onClick={()=>openEdit(detailParent)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white"><Pencil size={16}/>{t.edit}</button>
    </section></div>,document.body)}

    {deleteTarget && createPortal(<div className="fixed inset-0 z-[40] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" onMouseDown={e=>{if(e.target===e.currentTarget&&!deleting)setDeleteTarget(null);}}><section role="dialog" aria-modal="true" className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl ${dark?'border-rose-500/30 bg-[#101827] text-slate-100':'border-slate-200 bg-white text-slate-900'}`}><div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500"><Trash2 size={22}/></div><h2 className="text-lg font-black">{t.deleteTitle}</h2><p className={`mt-2 text-sm ${muted}`}>{t.deleteHint}</p><p className="mt-2 text-sm font-semibold">{deleteTarget.full_name}</p><div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button disabled={deleting} onClick={()=>setDeleteTarget(null)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${dark?'border-slate-700':'border-slate-200'}`}>{t.cancel}</button><button disabled={deleting} onClick={()=>void deleteParent()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{deleting?<Loader2 size={16} className="animate-spin"/>:<Trash2 size={16} />}{t.confirmDelete}</button></div></section></div>,document.body)}
  </div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block min-w-0"><span className="mb-1.5 block text-sm font-semibold">{label}</span>{children}</label>; }
function StatCard({ dark, label, value, icon, tint }: { dark: boolean; label: string; value: number; icon: React.ReactNode; tint: string }) { const colors: Record<string,string> = { sky:'text-sky-500 bg-sky-500/10',blue:'text-blue-500 bg-blue-500/10',violet:'text-violet-500 bg-violet-500/10',cyan:'text-cyan-500 bg-cyan-500/10' }; return <div className={`rounded-2xl border p-4 sm:p-5 ${dark?'border-white/10 bg-[#111827]/85':'border-slate-200 bg-white shadow-sm'}`}><div className="flex items-center justify-between"><span className={`text-sm font-medium ${dark?'text-slate-400':'text-slate-500'}`}>{label}</span><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[tint]||colors.sky}`}>{icon}</span></div><div className="mt-3 text-3xl font-black tracking-tight">{value.toLocaleString()}</div></div>; }
function ShieldIcon() { return <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500"><AlertCircle size={24}/></div>; }
