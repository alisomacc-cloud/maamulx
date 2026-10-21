import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  ShieldCheck, Search, Filter, RefreshCw, Layers, 
  WifiOff, Building2, Eye, Calendar, User, Database, 
  Activity, X, ChevronRight, FileText, Download 
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../contexts/appContext';
import { useAuthStore } from '../lib/authStore';
import { NetworkSensor } from '../components/common/NetworkSensor';

type Role = 'owner' | 'manager' | 'registrar' | '';
type SchoolBranch = { id: string; branch_name: string; branch_code?: string | null };
type AuditLog = {
  id: string;
  user_id: string | null;
  action: string | null;
  table_name: string | null;
  record_id: string | null;
  created_at: string;
  school_id: string | null;
  school_branch_id: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  [key: string]: unknown;
};

const translations = {
  so: {
    title: 'Diiwaanka Dhaqdhaqaaqa (Audit Logs)',
    subtitle: 'La soco oo baadh dhammaan isbeddellada iyo fowdada nidaamka ka dhacda',
    search: 'Ku raadi falka, miiska ama qofka sameeyay...',
    totalLogs: 'Wadarta Diiwaannada',
    recentActivity: 'Dhaqdhaqaaqa Maanta',
    action: 'Falka (Action)',
    table: 'Miiska (Table)',
    user: 'Isticmaalaha',
    date: 'Taariikhda',
    details: 'Faahfaahin',
    close: 'Xir',
    oldData: 'Xogtii Hore',
    newData: 'Xogta Cusub',
    metadata: 'Metadata',
    noLogs: 'Wax diiwaan ah lama helin.',
    offline: 'Offline ayaad ku jirtaa. Xogta la kaydiyey ayaa la isticmaalayaa.',
    online: 'Online',
    refresh: 'Refresh',
    refreshing: 'Waa la cusboonaysiinayaa...',
    access: 'Kaliya Owner iyo Maamulayaasha ayaa geli kara boggan.',
    missingSchool: 'Xogta dugsiga lama helin. Fadlan mar kale gal.',
    missingBranch: 'Akoonkaagu ma laha laan loo xilsaaray.',
    branchScope: 'Waxaad arkaysaa diiwaannada laanta laguu xilsaaray.',
    schoolScope: 'Waxaad arkaysaa diiwaannada dugsigaaga.',
    allBranches: 'Dhammaan Laamaha',
    allTables: 'Dhammaan Miisaska',
    allActions: 'Dhammaan Ficilada',
    filterByTable: 'Miiska',
    filterByAction: 'Ficilka',
    exportCSV: 'Soo deji CSV'
  },
  en: {
    title: 'Audit Logs',
    subtitle: 'Monitor and track system activities, changes, and security events',
    search: 'Search by action, table name, or user...',
    totalLogs: 'Total Audit Logs',
    recentActivity: 'Recent Activities',
    action: 'Action',
    table: 'Table Name',
    user: 'User ID',
    date: 'Timestamp',
    details: 'View Details',
    close: 'Close',
    oldData: 'Previous Data',
    newData: 'New Data',
    metadata: 'Metadata',
    noLogs: 'No audit logs found.',
    offline: 'You are offline. Showing saved data.',
    online: 'Online',
    refresh: 'Refresh',
    refreshing: 'Refreshing...',
    access: 'Only Owner and Managers can access this page.',
    missingSchool: 'School information is missing. Please sign in again.',
    missingBranch: 'Your account has no assigned branch.',
    branchScope: 'Showing audit logs for your assigned branch.',
    schoolScope: 'Showing audit logs for your school.',
    allBranches: 'All Branches',
    allTables: 'All Tables',
    allActions: 'All Actions',
    filterByTable: 'Table',
    filterByAction: 'Action Type',
    exportCSV: 'Export CSV'
  },
  am: {
    title: 'የኦዲት ምዝግብ ማስታወሻዎች (Audit Logs)',
    subtitle: ' የስርዓቱን እንቅስቃሴዎች እና ለውጦች ይቆጣጠሩ',
    search: 'በድርጊት፣ በሰንጠረዥ ስም ወይም በተጠቃሚ ይፈልጉ...',
    totalLogs: 'ጠቅላላ መዝገቦች',
    recentActivity: 'የቅርብ ጊዜ እንቅስቃሴዎች',
    action: 'ድርጊት',
    table: 'ሰንጠረዥ',
    user: 'ተጠቃሚ',
    date: 'ቀን',
    details: 'ዝርዝር ica',
    close: 'ዝጋ',
    oldData: 'ቀድሞ የነበረ ውሂብ',
    newData: 'አዲስ ውሂብ',
    metadata: 'የግንኙነት መረጃ',
    noLogs: 'ምንም የኦዲት መዝገብ አልተገኘም።',
    offline: 'ከመስመር ውጭ ነዎት።',
    online: 'Online',
    refresh: 'አድስ',
    refreshing: 'በማደስ ላይ...',
    access: 'ይህን ገጽ ማየት የሚችሉት Owner እና Manager ብቻ ናቸው።',
    missingSchool: 'የትምህርት ቤት መረጃ የለም።',
    missingBranch: 'ቅርንጫፍ አልተመደበም።',
    branchScope: 'ለተመደበው ቅርንጫፍ መዝገቦች ብቻ እያዩ ነው።',
    schoolScope: 'የትምህርት ቤትዎን መዝገቦች እያዩ ነው።',
    allBranches: 'ሁሉም ቅርንጫፎች',
    allTables: 'ሁሉም ሰንጠረዦች',
    allActions: 'ሁሉም ድርጊቶች',
    filterByTable: 'ሰንጠረዥ',
    filterByAction: 'ድርጊት',
    exportCSV: 'ወደ CSV አውርድ'
  }
} as const;

type Lang = keyof typeof translations;
const CACHE = 'maamulx_audit_logs_cache_v1';
const BRANCH_CACHE = 'maamulx_school_branches_cache_v1';

const normalizeRole = (v: unknown) => String(v ?? '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
const canonicalRole = (v: unknown): Role => {
  const r = normalizeRole(v);
  if (['owner','school owner','schoolowner','school admin','school administrator','super admin','superadmin'].includes(r)) return 'owner';
  if (['manager','school manager','branch manager','school branch manager'].includes(r)) return 'manager';
  if (['registrar','school registrar','admission registrar','admissions registrar'].includes(r)) return 'registrar';
  return '';
};

const readStore = <T,>(key: string, fallback: T): T => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } };
const writeStore = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.error('Cache error:', e); } };

export function AuditLogs() {
  const { darkMode, language } = useApp();
  const dark = darkMode;
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const { profile } = useAuthStore();
  const lang: Lang = language === 'en' || language === 'am' ? language : 'so';
  const t = translations[lang];

  const schoolId = String(profile?.school_id ?? '');
  const branchId = String(profile?.school_branch_id || profile?.branch_id || '');
  const [role, setRole] = useState<Role>('');
  const [roleLoading, setRoleLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<{text:string; kind:'success'|'error'|'info'} | null>(null);

  const [logsList, setLogsList] = useState<AuditLog[]>([]);
  const [branches, setBranches] = useState<SchoolBranch[]>(() => readStore<SchoolBranch[]>(`${BRANCH_CACHE}_${schoolId}`, []));
  const [selectedBranchId, setSelectedBranchId] = useState('all');
  const [selectedTableFilter, setSelectedTableFilter] = useState('all');
  const [selectedActionFilter, setSelectedActionFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State for viewing full log details
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const allowed = role === 'owner' || role === 'manager';
  const branchScoped = role === 'manager';
  const cacheKey = `${CACHE}_${schoolId}_${branchScoped ? branchId : (selectedBranchId === 'all' ? 'all' : selectedBranchId)}`;

  const pageClass = `relative min-h-screen p-2 sm:p-4 space-y-4 transition-colors duration-300 overflow-x-hidden font-sans ${darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'}`;
  const cardClass = `rounded-2xl border p-4 sm:p-5 backdrop-blur-md transition-all ${darkMode ? 'bg-[#111827]/95 border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,.12)]' : 'bg-white/95 border-blue-100 shadow-[0_10px_30px_-10px_rgba(15,23,42,.10)]'}`;
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white placeholder:text-slate-500' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'}`;
  const filterSelectClass = `rounded-xl border px-3 py-2.5 text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-500/30 ${darkMode ? 'bg-[#0F172A] border-slate-700/80 text-white' : 'bg-white border-slate-200 text-slate-900'}`;

  const inScope = useCallback((item: AuditLog) => {
    if (item.school_id && item.school_id !== schoolId) return false;
    if (branchScoped) return Boolean(branchId) && item.school_branch_id === branchId;
    return role === 'owner' && selectedBranchId !== 'all' ? item.school_branch_id === selectedBranchId : true;
  }, [schoolId, branchScoped, branchId, role, selectedBranchId]);

  const saveCache = useCallback((rows: AuditLog[]) => {
    writeStore(cacheKey, rows);
    setLogsList(rows);
  }, [cacheKey]);

  const resolveRole = useCallback(async () => {
    setRoleLoading(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) { setRole(''); return; }
      const p = profile as any;
      let resolved = canonicalRole(p?.role_name || p?.role?.name || (typeof p?.role === 'string' ? p.role : '') || p?.user_role || p?.role_key);
      if (!resolved && p?.role_id) {
        const { data, error } = await supabase.from('roles').select('name').eq('id', p.role_id).maybeSingle();
        if (error) throw error;
        resolved = canonicalRole(data?.name);
      }
      setRole(resolved);
    } catch (error) {
      console.error('Role resolution failed:', error);
      setRole('');
    } finally { setRoleLoading(false); }
  }, [profile]);

  const fetchLogs = useCallback(async () => {
    if (!schoolId || !allowed) { setLogsList([]); setLoading(false); return; }
    if (branchScoped && !branchId) { setLogsList([]); setLoading(false); setNotice({text:t.missingBranch,kind:'error'}); return; }
    
    const cachedFirst = readStore<AuditLog[]>(cacheKey, []).filter(inScope);
    if (cachedFirst.length) setLogsList(cachedFirst);
    setLoading(cachedFirst.length === 0);

    try {
      let query = supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(250);
      if (schoolId) query = query.eq('school_id', schoolId);
      if (branchScoped) query = query.eq('school_branch_id', branchId);
      else if (role === 'owner' && selectedBranchId !== 'all') query = query.eq('school_branch_id', selectedBranchId);

      const { data, error } = await query;
      if (error) throw error;
      saveCache(((data || []) as AuditLog[]).filter(inScope));
      setNotice(null);
    } catch (error) {
      console.error('Fetching audit logs failed:', error);
      const cached = readStore<AuditLog[]>(cacheKey, []).filter(inScope);
      setLogsList(cached);
      setNotice({text: isOnline ? 'Could not load audit logs from database.' : t.offline, kind: isOnline ? 'error' : 'info'});
    } finally { setLoading(false); }
  }, [schoolId, allowed, branchScoped, branchId, role, selectedBranchId, t, saveCache, inScope, cacheKey, isOnline]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchLogs();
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
    if (!schoolId || !allowed || (branchScoped && !branchId)) { setLogsList([]); setLoading(false); return; }
    void fetchLogs();
  }, [roleLoading, schoolId, allowed, branchScoped, branchId, fetchLogs]);

  // Extract unique tables and actions dynamically for filter dropdowns
  const tableOptions = useMemo(() => {
    const tables = new Set<string>();
    logsList.forEach(l => { if (l.table_name) tables.add(l.table_name); });
    return Array.from(tables).sort();
  }, [logsList]);

  const actionOptions = useMemo(() => {
    const actions = new Set<string>();
    logsList.forEach(l => { if (l.action) actions.add(l.action); });
    return Array.from(actions).sort();
  }, [logsList]);

  // Filter logs based on search, table, and action type
  const filteredLogs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return logsList.filter(item => {
      const matchesSearch = String(item.action || '').toLowerCase().includes(term) || 
                            String(item.table_name || '').toLowerCase().includes(term) || 
                            String(item.user_id || '').toLowerCase().includes(term);
      const matchesTable = selectedTableFilter === 'all' || item.table_name === selectedTableFilter;
      const matchesAction = selectedActionFilter === 'all' || item.action === selectedActionFilter;
      return matchesSearch && matchesTable && matchesAction;
    });
  }, [logsList, searchTerm, selectedTableFilter, selectedActionFilter]);

  // Export CSV feature
  const exportToCSV = () => {
    if (!filteredLogs.length) return;
    const headers = ["ID,Action,Table Name,Record ID,User ID,Timestamp,IP Address"];
    const rows = filteredLogs.map(l => [
      `"${l.id}"`,
      `"${l.action || ''}"`,
      `"${l.table_name || ''}"`,
      `"${l.record_id || ''}"`,
      `"${l.user_id || ''}"`,
      `"${l.created_at}"`,
      `"${l.ip_address || ''}"`
    ].join(","));
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Audit_Logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (roleLoading || loading) return (
    <div className={pageClass}><NetworkSensor/><div className={`rounded-3xl border p-6 space-y-6 animate-pulse ${darkMode?'bg-[#101827] border-blue-500/20':'bg-white border-slate-200'}`}>
      <div className="flex gap-4 items-center"><div className={`w-14 h-14 rounded-2xl ${darkMode?'bg-white/10':'bg-slate-200'}`}/><div className="space-y-2"><div className={`h-7 w-48 rounded ${darkMode?'bg-white/10':'bg-slate-200'}`}/><div className={`h-4 w-64 rounded ${darkMode?'bg-white/5':'bg-slate-100'}`}/></div></div>
      <div className="grid sm:grid-cols-2 gap-4">{[1,2].map(n=><div key={n} className={`h-28 rounded-2xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>)}</div><div className={`h-16 rounded-2xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>{[1,2,3,4,5].map(n=><div key={n} className={`h-12 rounded-xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>)}</div></div>
  );

  if (!schoolId || !allowed || (branchScoped && !branchId)) return (
    <div className={`${pageClass} flex items-center justify-center`}><NetworkSensor/><div className={`${cardClass} max-w-lg text-center`}><ShieldCheck size={40} className="mx-auto mb-4 text-blue-500"/><h2 className="text-xl font-bold mb-2">{!schoolId?t.missingSchool:!allowed?t.access:t.missingBranch}</h2><p className="text-sm opacity-75">{!schoolId?t.missingSchool:!allowed?t.access:t.missingBranch}</p></div></div>
  );

  return (
    <div className={pageClass}>
      <NetworkSensor />
      
      {/* Ambient Background Layers */}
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
      </div>

      <div className={`w-full max-w-none p-4 sm:p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        <div className="relative z-10 space-y-5">
          
          {/* Header Section */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className={`h-12 w-12 flex shrink-0 items-center justify-center rounded-2xl ${darkMode ? 'bg-blue-500/15 text-blue-300 border border-blue-400/20' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                <Activity size={24}/>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{t.title}</h1>
                <p className={`text-xs sm:text-sm mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t.subtitle}</p>
              </div>
            </div>
            
            {/* Top Right Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <div className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold border ${isOnline ? (darkMode ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-emerald-200 bg-emerald-50 text-emerald-700') : (darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-amber-200 bg-amber-50 text-amber-700')}`}>
                <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                {isOnline ? t.online : t.offline}
              </div>

              <button 
                onClick={handleRefresh} 
                disabled={refreshing}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold border cursor-pointer transition ${darkMode ? 'border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-400' : ''}/>
                <span>{refreshing ? t.refreshing : t.refresh}</span>
              </button>

              <button 
                onClick={exportToCSV}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold border cursor-pointer transition ${darkMode ? 'border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                <Download size={16} />
                <span>{t.exportCSV}</span>
              </button>
            </div>
          </div>

          {/* Scope Info Banner */}
          <div className={`flex items-center justify-between gap-3 p-3 rounded-2xl border ${darkMode ? 'border-slate-800 bg-[#0F172A]/70 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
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

          {!isOnline && (
            <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${darkMode?'border-amber-500/25 bg-amber-500/10 text-amber-200':'border-amber-200 bg-amber-50 text-amber-800'}`}>
              <WifiOff size={18}/>
              <div>{t.offline}</div>
            </div>
          )}

          {notice && (
            <div className={`flex justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${notice.kind==='success'?(darkMode?'border-emerald-500/25 bg-emerald-500/10 text-emerald-300':'border-emerald-200 bg-emerald-50 text-emerald-700'):notice.kind==='error'?(darkMode?'border-rose-500/25 bg-rose-500/10 text-rose-300':'border-rose-200 bg-rose-50 text-rose-700'):(darkMode?'border-blue-500/25 bg-blue-500/10 text-blue-200':'border-blue-200 bg-blue-50 text-blue-700')}`}>
              <span>{notice.text}</span>
              <button onClick={()=>setNotice(null)}><X size={16}/></button>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={`${cardClass} flex items-center justify-between`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${darkMode?'text-slate-400':'text-slate-500'}`}>{t.totalLogs}</p>
                <h3 className="text-2xl font-black mt-1">{logsList.length}</h3>
              </div>
              <div className={`p-3 rounded-xl border ${darkMode?'bg-blue-500/10 border-blue-500/20 text-blue-300':'bg-blue-50 border-blue-100 text-blue-600'}`}>
                <Database size={22}/>
              </div>
            </div>

            <div className={`${cardClass} flex items-center justify-between`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${darkMode?'text-slate-400':'text-slate-500'}`}>{t.recentActivity}</p>
                <h3 className="text-2xl font-black mt-1">{logsList.filter(l => new Date(l.created_at).toDateString() === new Date().toDateString()).length}</h3>
              </div>
              <div className={`p-3 rounded-xl border ${darkMode?'bg-emerald-500/10 border-emerald-500/20 text-emerald-300':'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                <Activity size={22}/>
              </div>
            </div>
          </div>

          {/* Filters Bar Section */}
          <div className={cardClass}>
            <div className="flex items-center gap-2 mb-3 font-bold text-xs uppercase tracking-wider text-blue-400">
              <Filter size={15} />
              <span>Filters</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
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

              {/* Table Filter */}
              <select 
                value={selectedTableFilter} 
                onChange={e => setSelectedTableFilter(e.target.value)} 
                className={filterSelectClass}
              >
                <option value="all">{t.allTables}</option>
                {tableOptions.map((tbl, idx) => (
                  <option key={idx} value={tbl}>{tbl}</option>
                ))}
              </select>

              {/* Action Filter */}
              <select 
                value={selectedActionFilter} 
                onChange={e => setSelectedActionFilter(e.target.value)} 
                className={filterSelectClass}
              >
                <option value="all">{t.allActions}</option>
                {actionOptions.map((act, idx) => (
                  <option key={idx} value={act}>{act}</option>
                ))}
              </select>

              {/* Branch Selector (if Owner) */}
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
            </div>
          </div>
          
          {/* Main Audit Logs Data Table */}
          <div className={cardClass}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Layers size={19} className="text-blue-500"/>
                <h2 className="font-bold">{t.title}</h2>
              </div>
              <span className={`text-xs ${darkMode?'text-slate-400':'text-slate-500'}`}>{filteredLogs.length} / {logsList.length}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left border-collapse">
                <thead>
                  <tr className={`border-b text-xs uppercase tracking-wider ${darkMode?'border-slate-800 text-slate-400':'border-slate-200 text-slate-500'}`}>
                    <th className="py-3 px-4">{t.action}</th>
                    <th className="py-3 px-4">{t.table}</th>
                    <th className="py-3 px-4">{t.user}</th>
                    <th className="py-3 px-4">{t.date}</th>
                    <th className="py-3 px-4 text-right">{t.details}</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-sm ${darkMode?'divide-slate-800/70':'divide-slate-100'}`}>
                  {filteredLogs.length ? filteredLogs.map(item => (
                    <tr key={item.id} className={darkMode ? 'hover:bg-blue-500/5' : 'hover:bg-blue-50/70'}>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                          String(item.action).toLowerCase().includes('insert') || String(item.action).toLowerCase().includes('create') ? (darkMode ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border-emerald-200') :
                          String(item.action).toLowerCase().includes('delete') ? (darkMode ? 'bg-rose-500/10 text-rose-300 border-rose-500/20' : 'bg-rose-50 text-rose-700 border-rose-200') :
                          (darkMode ? 'bg-blue-500/10 text-blue-300 border-blue-500/20' : 'bg-blue-50 text-blue-700 border-blue-200')
                        }`}>
                          {item.action || 'ACTION'}
                        </span>
                      </td>
                      <td className={`py-3 px-4 font-semibold ${darkMode?'text-slate-200':'text-slate-800'}`}>{item.table_name || '—'}</td>
                      <td className={`py-3 px-4 text-xs font-mono ${darkMode?'text-slate-400':'text-slate-500'}`}>{item.user_id ? `${item.user_id.slice(0, 8)}...` : 'System'}</td>
                      <td className={`py-3 px-4 text-xs ${darkMode?'text-slate-300':'text-slate-600'}`}>
                        {new Date(item.created_at).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button 
                          onClick={() => setSelectedLog(item)} 
                          title="View Details" 
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${darkMode ? 'bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 border border-blue-500/20' : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'}`}
                        >
                          <Eye size={14}/>
                          <span>{t.details}</span>
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className={`py-12 text-center ${darkMode?'text-slate-400':'text-slate-500'}`}>
                        <FileText size={28} className="mx-auto mb-2 opacity-50"/>
                        {t.noLogs}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {/* Log Details Portal Modal */}
      {selectedLog && createPortal(
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" onMouseDown={e=>{if(e.target===e.currentTarget)setSelectedLog(null);}}>
          <section role="dialog" aria-modal="true" className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border p-6 shadow-2xl ${darkMode?'border-blue-500/30 bg-[#111827] text-slate-100':'border-slate-200 bg-white text-slate-900'}`}>
            <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-700/50">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-blue-500">{selectedLog.table_name || 'Audit Log'}</span>
                <h3 className="text-lg font-black mt-0.5">{selectedLog.action || 'Activity Details'}</h3>
              </div>
              <button onClick={() => setSelectedLog(null)} className={`p-2 rounded-xl ${darkMode?'text-slate-400 hover:bg-slate-800':'text-slate-500 hover:bg-slate-100'}`}>
                <X size={20}/>
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className={`p-3 rounded-xl border ${darkMode?'bg-slate-900/60 border-slate-800':'bg-slate-50 border-slate-200'}`}>
                  <span className="font-semibold text-slate-400 block mb-1">Record ID</span>
                  <span className="font-mono">{selectedLog.record_id || 'N/A'}</span>
                </div>
                <div className={`p-3 rounded-xl border ${darkMode?'bg-slate-900/60 border-slate-800':'bg-slate-50 border-slate-200'}`}>
                  <span className="font-semibold text-slate-400 block mb-1">Timestamp</span>
                  <span>{new Date(selectedLog.created_at).toLocaleString()}</span>
                </div>
              </div>

              {selectedLog.old_data && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-1.5">{t.oldData}</h4>
                  <pre className={`p-3 rounded-xl text-xs overflow-x-auto font-mono ${darkMode?'bg-slate-900 text-rose-200 border border-rose-500/20':'bg-slate-100 text-rose-800 border border-rose-200'}`}>
                    {JSON.stringify(selectedLog.old_data, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.new_data && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1.5">{t.newData}</h4>
                  <pre className={`p-3 rounded-xl text-xs overflow-x-auto font-mono ${darkMode?'bg-slate-900 text-emerald-200 border border-emerald-500/20':'bg-slate-100 text-emerald-800 border border-emerald-200'}`}>
                    {JSON.stringify(selectedLog.new_data, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-1.5">{t.metadata}</h4>
                  <pre className={`p-3 rounded-xl text-xs overflow-x-auto font-mono ${darkMode?'bg-slate-900 text-blue-200 border border-blue-500/20':'bg-slate-100 text-blue-800 border border-blue-200'}`}>
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className={`mt-6 flex justify-end pt-3 border-t ${darkMode?'border-slate-800':'border-slate-100'}`}>
              <button onClick={() => setSelectedLog(null)} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer">
                {t.close}
              </button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
}