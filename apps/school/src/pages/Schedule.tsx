import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from "../lib/supabase";
import {
  Clock, Plus, Trash2, Loader2, X, Building2, GraduationCap,
  AlertTriangle, Settings2, Check, CalendarDays, WifiOff, RefreshCw, ArrowLeftRight
} from 'lucide-react';
import { useApp } from '../contexts/appContext';
import { NetworkSensor } from '../components/common/NetworkSensor';

// Translations Dictionary (Somali, English, Amharic)
const translations = {
  so: {
    title: "Jadwalka Casharrada & Saacadaha (Timetable)",
    subtitle: "Dooro heerka (grade), kadibna u dhis jadwalka fasal kasta — isdhaca macallinku si otomaatig ah ayaa laguu tusayaa",
    branchSelector: "Dooro Laanta (Branch)",
    allBranches: "Dhammaan Laamaha",
    selectGrade: "Dooro Heerka (Grade)",
    pickGradeFirst: "Fadlan marka hore dooro heer (grade) si aad jadwalka u aragto.",
    period: "Period",
    subject: "Maadada",
    teacher: "Macallinka",
    selectSubject: "Dooro Maadada",
    selectTeacher: "Dooro Macallinka",
    startTime: "Waqtiga Bilowga",
    endTime: "Waqtiga Dhammaadka",
    save: "Keydso",
    cancel: "Jooji",
    delete: "Tirtir",
    addSlot: "Ku dar",
    editSlot: "Wax ka beddel",
    alreadySaved: "(Slot-kan horay ayaa loo qoray — update ayaad samaynaysaa)",
    oneSubjectNote: "Boos kasta wuxuu qaadan karaa hal maaddo oo kaliya.",
    conflictWarning: "Digniin: Macallinkan horay ayuu ugu jadwalsanaa fasal kale isla maalintaas iyo period-kaas!",
    conflictWith: "Waxay la kulmaysaa",
    noTeacherForSubject: "Macallin looma assign-garayn maadadan fasalkan.",
    savedOk: "Jadwalka si guul leh ayaa loo keydiyay.",
    deletedOk: "Slot-ka waa la tirtiray.",
    deleteConfirm: "Ma hubtaa inaad tirtirto jadwalkaan?",
    settingsTitle: "Dejinta Period-yada & Maalmaha",
    periodsCount: "Tirada Period-yada Maalintii",
    firstStart: "Waqtiga Bilowga ee Period-ka 1-aad",
    duration: "Muddada Period Kasta (daqiiqo)",
    breakMinutes: "Muddada Nasashada (daqiiqo)",
    breakAfter: "Nasashadu waxay dhacdaa kadib",
    noBreak: "Nasasho ma jirto",
    breakLabel: "Nasasho",
    backToBackNote: "Period-yadu isla markiiba isku xigaan; kaliya nasashadu ayay kala dhex gashaa.",
    apply: "Dalbo",
    workingDays: "Maalmaha Dugsigu Furan Yahay",
    presetMonFri: "Isniin – Jimce",
    presetSatWed: "Sabti – Arbaco",
    presetSunThu: "Axad – Khamiis",
    weekend: "Fasaxa (Weekend)",
    fiveDaysNote: "Dugsigu wuxuu furan yahay 5 maalmood; 2-da kale waa weekend.",
    hiddenSlots: "{n} slot ayaa ka baxsan maalmaha/period-yada hadda la doortay (way qarsoon yihiin laakiin waa la hayaa).",
    monday: "Isniin", tuesday: "Talaado", wednesday: "Arbaco",
    thursday: "Khamiis", friday: "Jimco", saturday: "Sabti", sunday: "Axad",
    offlineTitle: "Internet ma jiro", offlineMessage: "Waxaad arkaysaa jadwalkii ugu dambeeyay ee qalabkan ku kaydsanaa. Wax ka beddelku wuxuu shaqaynayaa marka internetku soo noqdo.", retry: "Cusboonaysii", noOfflineCache: "Internet ma jiro, mana jiro jadwal hore oo qalabkan ku kaydsan.",
  },
  en: {
    title: "Class Schedule & Timetable",
    subtitle: "Pick a grade, then build each class's timetable — teacher clashes are flagged automatically",
    branchSelector: "Select Branch",
    allBranches: "All Branches",
    selectGrade: "Select Grade",
    pickGradeFirst: "Please select a grade to view its timetable.",
    period: "Period",
    subject: "Subject",
    teacher: "Teacher",
    selectSubject: "Select Subject",
    selectTeacher: "Select Teacher",
    startTime: "Start Time",
    endTime: "End Time",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    addSlot: "Add",
    editSlot: "Edit",
    alreadySaved: "(This slot already exists — you're updating it)",
    oneSubjectNote: "Each slot holds exactly one subject.",
    conflictWarning: "Warning: This teacher is already scheduled for another class at this exact day and period!",
    conflictWith: "Conflicts with",
    noTeacherForSubject: "No teacher is assigned to this subject in this class.",
    savedOk: "Timetable slot saved successfully.",
    deletedOk: "Slot removed.",
    deleteConfirm: "Are you sure you want to delete this schedule?",
    settingsTitle: "Periods & Working Days",
    periodsCount: "Number of Periods per Day",
    firstStart: "Period 1 Start Time",
    duration: "Duration per Period (minutes)",
    breakMinutes: "Break Length (minutes)",
    breakAfter: "Break takes place after",
    noBreak: "No break",
    breakLabel: "Break",
    backToBackNote: "Periods run back-to-back; only the break sits between them.",
    apply: "Apply",
    workingDays: "School Working Days",
    presetMonFri: "Mon – Fri",
    presetSatWed: "Sat – Wed",
    presetSunThu: "Sun – Thu",
    weekend: "Weekend",
    fiveDaysNote: "The school runs 5 days a week; the other 2 are the weekend.",
    hiddenSlots: "{n} slot(s) fall outside the current days/periods (hidden, but still saved).",
    monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday",
    thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday",
    offlineTitle: "You are offline", offlineMessage: "Showing the latest timetable saved on this device. Editing is available again when the connection returns.", retry: "Refresh", noOfflineCache: "You are offline and no previously saved timetable is available on this device.",
  },
  am: {
    title: "የክፍል ሰሌዳ እና የጊዜ ሰሌዳ",
    subtitle: "ክፍል ደረጃ ይምረጡ፣ ከዚያ የእያንዳንዱን ክፍል ሰሌዳ ይገንቡ — የመምህር ግጭት በራስ-ሰር ይነገራል",
    branchSelector: "ቅርንጫፍ ይምረጡ",
    allBranches: "ሁሉም ቅርንጫፎች",
    selectGrade: "ክፍል ደረጃ ይምረጡ",
    pickGradeFirst: "እባክዎ ሰሌዳውን ለማየት ክፍል ደረጃ ይምረጡ።",
    period: "ክፍለ ጊዜ",
    subject: "ትምህርት",
    teacher: "አስተማሪ",
    selectSubject: "ትምህርት ይምረጡ",
    selectTeacher: "አስተማሪ ይምረጡ",
    startTime: "መጀመሪያ ሰዓት",
    endTime: "መጨረሻ ሰዓት",
    save: "አስቀምጥ",
    cancel: "ሰርዝ",
    delete: "ሰርዝ",
    addSlot: "ጨምር",
    editSlot: "አስተካክል",
    alreadySaved: "(ይህ ክፍለ ጊዜ አስቀድሞ አለ — እያዘመኑ ነው)",
    oneSubjectNote: "እያንዳንዱ ክፍለ ጊዜ አንድ ትምህርት ብቻ ይይዛል።",
    conflictWarning: "ማስጠንቀቂያ፦ ይህ አስተማሪ በዚህ ቀን እና ክፍለ ጊዜ ሌላ ክፍል ተይዟል!",
    conflictWith: "ግጭት ያለው ከ",
    noTeacherForSubject: "በዚህ ክፍል ለዚህ ትምህርት አስተማሪ አልተመደበም።",
    savedOk: "ሰሌዳው ተቀምጧል።",
    deletedOk: "ክፍለ ጊዜው ተሰርዟል።",
    deleteConfirm: "ይህን ሰሌዳ መሰረዝ እርግጠኛ ነዎት?",
    settingsTitle: "ክፍለ ጊዜዎች እና የትምህርት ቀናት",
    periodsCount: "በቀን የሚኖሩ ክፍለ ጊዜያት ብዛት",
    firstStart: "የ1ኛ ክፍለ ጊዜ መጀመሪያ ሰዓት",
    duration: "የእያንዳንዱ ክፍለ ጊዜ ርዝመት (ደቂቃ)",
    breakMinutes: "የእረፍት ርዝመት (ደቂቃ)",
    breakAfter: "እረፍቱ የሚሆነው ከዚህ በኋላ",
    noBreak: "እረፍት የለም",
    breakLabel: "እረፍት",
    backToBackNote: "ክፍለ ጊዜዎች ተከታትለው ይሄዳሉ፤ እረፍቱ ብቻ በመካከላቸው ይገባል።",
    apply: "ተግብር",
    workingDays: "የትምህርት ቤቱ የስራ ቀናት",
    presetMonFri: "ሰኞ – አርብ",
    presetSatWed: "ቅዳሜ – ረቡዕ",
    presetSunThu: "እሑድ – ሐሙስ",
    weekend: "ቅዳሜና እሑድ (ዕረፍት)",
    fiveDaysNote: "ትምህርት ቤቱ በሳምንት 5 ቀን ይሰራል፤ ሌሎቹ 2 ቀናት ዕረፍት ናቸው።",
    hiddenSlots: "{n} ክፍለ ጊዜ አሁን ከተመረጡት ቀናት/ክፍለ ጊዜዎች ውጪ ነው (ተደብቋል፣ ግን ተቀምጧል)።",
    monday: "ሰኞ", tuesday: "ማክሰኞ", wednesday: "እሮብ",
    thursday: "ሐሙስ", friday: "አርብ", saturday: "ቅዳሜ", sunday: "እሑድ",
    offlineTitle: "ኢንተርኔት የለም", offlineMessage: "በዚህ መሣሪያ ላይ የተቀመጠው የመጨረሻ የጊዜ ሰሌዳ እየታየ ነው። ኢንተርኔት ሲመለስ ማስተካከል ይችላሉ።", retry: "አድስ", noOfflineCache: "ኢንተርኔት የለም፣ በዚህ መሣሪያም የቀድሞ ሰሌዳ አልተቀመጠም።",
  }
};

// A school week is always 5 working days; the other 2 days are the weekend.
const DAY_PRESETS: Record<string, string[]> = {
  mon_fri: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  sat_wed: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
  sun_thu: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
};

const ALL_GRADES = '__ALL_GRADES__';

const WEEKEND_BY_PRESET: Record<string, string[]> = {
  mon_fri: ["Saturday", "Sunday"],
  sat_wed: ["Thursday", "Friday"],
  sun_thu: ["Friday", "Saturday"],
};

const PRESET_LABEL_KEYS: { key: string; label: string }[] = [
  { key: "mon_fri", label: "presetMonFri" },
  { key: "sat_wed", label: "presetSatWed" },
  { key: "sun_thu", label: "presetSunThu" },
];

// Build default start/end times from the admin's own settings
function buildDefaultTimes(
  count: number,
  firstStart: string,
  durationMin: number,
  breakAfter: number, // 0 = no break
  breakMin: number
) {
  const toMin = (v: string) => { const [h, m] = v.split(":").map(Number); return h * 60 + m; };
  const toHHMM = (n: number) => `${String(Math.floor(n / 60) % 24).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const out: Record<number, { start: string; end: string }> = {};
  let cursor = toMin(firstStart || "08:00");
  for (let p = 1; p <= count; p++) {
    out[p] = { start: toHHMM(cursor), end: toHHMM(cursor + durationMin) };
    cursor += durationMin; // the next period starts the moment this one ends...
    if (p === breakAfter) cursor += breakMin; // ...unless the break comes right after it
  }
  return out;
}

export function Schedule() {
  // AppContext exposes currentUser (not standalone schoolId/user fields).
  const { darkMode, language, currentUser } = useApp();
  const schoolId = currentUser?.schoolId || '';
  const user = currentUser;
  const t = (translations as any)[language] || translations["en"];

  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' ? true : navigator.onLine);
  const [mobileDay, setMobileDay] = useState('Monday');
  const [mobileSelectedPeriod, setMobileSelectedPeriod] = useState<number | null>(null);
  const [classesList, setClassesList] = useState<any[]>([]);
  const [subjectsList, setSubjectsList] = useState<any[]>([]);
  const [gradeSubjectsList, setGradeSubjectsList] = useState<any[]>([]);
  const [autoPreview, setAutoPreview] = useState<any[] | null>(null);
  const [autoGenerating, setAutoGenerating] = useState(false);
  const [showGenerateSetup, setShowGenerateSetup] = useState(false);
  const [weeklyFrequency, setWeeklyFrequency] = useState<Record<string, number>>({});
  const [generationTargetClassIds, setGenerationTargetClassIds] = useState<string[]>([]);
  const [teachersList, setTeachersList] = useState<any[]>([]);
  const [teacherSubjectsList, setTeacherSubjectsList] = useState<any[]>([]);
  const [branchesList, setBranchesList] = useState<any[]>([]);

  // Whole-school slots across every branch — used for the grid and clash checks
  const [allSlots, setAllSlots] = useState<any[]>([]);

  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");
  const [activeClassId, setActiveClassId] = useState("");

  // Period + working-day settings (set by whoever builds the timetable).
  // They're remembered per school in the browser so they don't reset on reload.
  const settingsKey = `timetable-settings-${schoolId || "default"}`;
  const savedRef = useRef<any>(null);
  if (savedRef.current === null) {
    try {
      savedRef.current = JSON.parse(localStorage.getItem(settingsKey) || "null") || {};
    } catch {
      savedRef.current = {};
    }
  }

  const [showSettings, setShowSettings] = useState(false);
  const [periodsCount, setPeriodsCount] = useState<number>(Math.max(1, Math.min(6, savedRef.current.periodsCount ?? 6)));
  const [firstStart, setFirstStart] = useState<string>(savedRef.current.firstStart ?? "08:00");
  const [durationMin, setDurationMin] = useState<number>(savedRef.current.durationMin ?? 45);
  const [breakMin, setBreakMin] = useState<number>(savedRef.current.breakMin ?? 15);
  const [breakAfterRaw, setBreakAfterRaw] = useState<number>(savedRef.current.breakAfter ?? 3); // 0 = no break
  // Older saved settings may hold a preset that no longer exists (e.g. Mon–Sat) — fall back to Mon–Fri
  const [dayPreset, setDayPreset] = useState<string>(
    DAY_PRESETS[savedRef.current.dayPreset] ? savedRef.current.dayPreset : "mon_fri"
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        settingsKey,
        JSON.stringify({ periodsCount, firstStart, durationMin, breakMin, breakAfter: breakAfterRaw, dayPreset })
      );
    } catch {
      /* storage unavailable — settings just won't persist */
    }
  }, [settingsKey, periodsCount, firstStart, durationMin, breakMin, breakAfterRaw, dayPreset]);

  const workingDays = DAY_PRESETS[dayPreset] || DAY_PRESETS.mon_fri;

  useEffect(() => {
    if (!workingDays.includes(mobileDay)) setMobileDay(workingDays[0] || "Monday");
  }, [workingDays, mobileDay]);

  // A break after the last period would be pointless, so it only counts inside the day
  const breakAfter =
    breakMin > 0 && breakAfterRaw >= 1 && breakAfterRaw < periodsCount ? breakAfterRaw : 0;

  const defaultTimes = useMemo(
    () => buildDefaultTimes(periodsCount, firstStart, durationMin, breakAfter, breakMin),
    [periodsCount, firstStart, durationMin, breakAfter, breakMin]
  );
  const periods = useMemo(() => Array.from({ length: periodsCount }, (_, i) => i + 1), [periodsCount]);

  // Slot editor
  const [editing, setEditing] = useState<{ day: string; period: number; existing?: any } | null>(null);
  const [formSubject, setFormSubject] = useState("");
  const [formDay, setFormDay] = useState("Monday");
  const [formPeriod, setFormPeriod] = useState(1);
  const [formTeacher, setFormTeacher] = useState("");
  const [formStart, setFormStart] = useState("");
  const [formEnd, setFormEnd] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [swapMode, setSwapMode] = useState(false);
  const [swapFirst, setSwapFirst] = useState<{ day: string; period: number; slot: any } | null>(null);
  const [swapping, setSwapping] = useState(false);

  const isOwnerOrAdmin = !!user?.isSuperAdmin || user?.role === 'owner' || user?.role === 'super_admin' || !user?.branchId;

  /* ---------------- data loading + device cache ---------------- */
  // Grade/class data and timetable cache are school-wide, never branch-scoped.
  const cacheKey = `maamulx-timetable-cache-v2-${schoolId || "no-school"}`;

  const readCache = () => {
    try {
      const raw = localStorage.getItem(cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const writeCache = (payload: Record<string, any>) => {
    try {
      localStorage.setItem(cacheKey, JSON.stringify({ ...payload, cachedAt: new Date().toISOString() }));
    } catch (error) {
      console.warn("Unable to cache timetable data:", error);
    }
  };

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    void loadScheduleData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, online]);

  const loadScheduleData = async () => {
    setLoading(true);
    const cached = readCache();

    if (!schoolId) {
      setClassesList([]);
      setSubjectsList([]);
      setGradeSubjectsList([]);
      setTeachersList([]);
      setTeacherSubjectsList([]);
      setBranchesList([]);
      setAllSlots([]);
      setLoading(false);
      return;
    }

    if (!online) {
      if (cached) {
        setClassesList(cached.classesList || []);
        setSubjectsList(cached.subjectsList || []);
        setGradeSubjectsList(cached.gradeSubjectsList || []);
        setTeachersList(cached.teachersList || []);
        setTeacherSubjectsList(cached.teacherSubjectsList || []);
        setBranchesList(cached.branchesList || []);
        setAllSlots(cached.allSlots || []);
      }
      setLoading(false);
      return;
    }

    try {
      const [branchRes, clsRes, subRes, tchRes, tsRes, slotsRes, gradeSubRes] = await Promise.all([
        schoolId
          ? supabase.from('school_branches').select('id, branch_name').eq('school_id', schoolId)
          : Promise.resolve({ data: [] as any[], error: null }),
        (() => {
          // Load all school classes first. Branch filtering happens locally so
          // selecting "All branches" or changing branch cannot empty this query.
          let q = supabase.from('classes')
            .select('id, class_name, grade, school_id, school_branch_id, status')
            .eq('school_id', schoolId);
          return q;
        })(),
        (() => {
          let q = supabase.from('subjects').select('id, subject_name, school_id');
          if (schoolId) q = q.eq('school_id', schoolId);
          return q;
        })(),
        (() => {
          let q = supabase.from('teachers').select('id, first_name, last_name, school_id');
          if (schoolId) q = q.eq('school_id', schoolId);
          return q;
        })(),
        // Actual school assignment records live in teacher_assignments.
        supabase.from('teacher_assignments')
          .select('id, school_id, school_branch_id, teacher_id, subject_id, class_id, academic_year')
          .eq('school_id', schoolId),
        (() => {
          // Clash checks intentionally include all branches in this school.
          let q = supabase.from('timetables').select('id, class_id, subject_id, teacher_id, day_of_week, period_number, start_time, end_time, school_branch_id, classes ( class_name )');
          if (schoolId) q = q.eq('school_id', schoolId);
          return q;
        })(),
        supabase.from('grade_subjects').select('id, school_id, grade, subject_id').eq('school_id', schoolId),
      ]);

      const firstError = [branchRes, clsRes, subRes, tchRes, tsRes, slotsRes, gradeSubRes].find((r: any) => r?.error)?.error;
      if (firstError) throw firstError;

      // Keep only the newest academic-year assignment set, so legacy rows
      // (for example 2019) do not leak into the current class timetable.
      const assignmentRows = (tsRes.data || []) as any[];
      const latestAcademicYear = assignmentRows
        .map(row => String(row.academic_year ?? '').trim())
        .filter(Boolean)
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0];
      const currentAssignments = latestAcademicYear
        ? assignmentRows.filter(row => String(row.academic_year ?? '').trim() === latestAcademicYear)
        : assignmentRows;

      const next = {
        branchesList: branchRes.data || [],
        classesList: clsRes.data || [],
        subjectsList: subRes.data || [],
        gradeSubjectsList: gradeSubRes.data || [],
        teachersList: tchRes.data || [],
        teacherSubjectsList: currentAssignments,
        allSlots: slotsRes.data || [],
      };
      setBranchesList(next.branchesList);
      setClassesList(next.classesList);
      setSubjectsList(next.subjectsList);
      setGradeSubjectsList(next.gradeSubjectsList);
      setTeachersList(next.teachersList);
      setTeacherSubjectsList(next.teacherSubjectsList);
      setAllSlots(next.allSlots);
      writeCache(next);
    } catch (err) {
      console.error("Error loading timetable:", err);
      const fallback = cached || readCache();
      if (fallback) {
        setClassesList(fallback.classesList || []);
        setSubjectsList(fallback.subjectsList || []);
        setGradeSubjectsList(fallback.gradeSubjectsList || []);
        setTeachersList(fallback.teachersList || []);
        setTeacherSubjectsList(fallback.teacherSubjectsList || []);
        setBranchesList(fallback.branchesList || []);
        setAllSlots(fallback.allSlots || []);
        setOnline(false);
      } else {
        flash('error', language === 'so'
          ? 'Xogta jadwalka lama soo dejin karin. Hubi internetka.'
          : language === 'am'
          ? 'የጊዜ ሰሌዳውን መረጃ መጫን አልተቻለም።'
          : 'Unable to load timetable data. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- grade -> classes -> active tab ---------------- */
  // The schema uses classes.grade (nullable) and classes.class_name.
  // Build a reliable label even if legacy class rows have a blank grade.
  const getGradeLabel = (row: any) => {
    const explicit = String(row?.grade ?? '').trim();
    if (explicit) return explicit;
    const name = String(row?.class_name ?? '').trim();
    const match = name.match(/(?:grade|class|year|level)\s*[-:]?\s*(kg|[0-9]+(?:\s*[-/]?\s*[a-z])?)/i);
    if (match?.[1]) return match[1].toUpperCase().replace(/\s+/g, '');
    const numericSection = name.match(/^\s*(\d+)\s*[-/]?\s*[a-z]+\s*$/i);
    if (numericSection?.[1]) return numericSection[1];
    // Keep classes with no grade metadata visible/selectable instead of hiding them.
    return name || 'Ungraded';
  };

  const classesInBranch = useMemo(() => {
    const active = classesList.filter(c => String(c.status ?? 'active').toLowerCase() !== 'inactive');
    // Owners/Admins can use the All Branches option. Other roles stay inside
    // their assigned branch even though the branch selector is hidden.
    const branchFilter = isOwnerOrAdmin ? selectedBranchId : (user?.branchId || selectedBranchId);
    if (!branchFilter) return active;
    return active.filter(c => c.school_branch_id == null || String(c.school_branch_id) === String(branchFilter));
  }, [classesList, selectedBranchId, isOwnerOrAdmin, user?.branchId]);

  const gradesList = useMemo(() => {
    const set = new Set<string>();
    classesInBranch.forEach(c => set.add(getGradeLabel(c)));
    return Array.from(set).filter(Boolean).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [classesInBranch]);

  const classesInGrade = useMemo(
    () => selectedGrade === ALL_GRADES ? classesInBranch : classesInBranch.filter(c => getGradeLabel(c) === String(selectedGrade).trim()),
    [classesInBranch, selectedGrade]
  );

  // If branch changes and the previously selected grade is no longer present,
  // automatically select the first available grade so the timetable loads.
  useEffect(() => {
    if (!gradesList.length) {
      setSelectedGrade('');
      setActiveClassId('');
      return;
    }
    if (selectedGrade === ALL_GRADES) return;
    if (!gradesList.includes(selectedGrade)) setSelectedGrade(gradesList[0]);
  }, [gradesList, selectedGrade]);

  useEffect(() => {
    if (classesInGrade.length === 0) { setActiveClassId(""); return; }
    if (!classesInGrade.find(c => c.id === activeClassId)) setActiveClassId(classesInGrade[0].id);
  }, [classesInGrade]);

  const currentSlots = useMemo(
    () => allSlots.filter(s => s.class_id === activeClassId),
    [allSlots, activeClassId]
  );

  // Slots saved for days/periods that the current settings don't display
  const hiddenCount = useMemo(
    () => currentSlots.filter(s => !workingDays.includes(s.day_of_week) || s.period_number > periodsCount).length,
    [currentSlots, workingDays, periodsCount]
  );

  const slotFor = (day: string, period: number) =>
    currentSlots.find(s => s.day_of_week === day && s.period_number === period);

  const teacherName = (id: string) => {
    const tc = teachersList.find(x => x.id === id);
    return tc ? `${tc.first_name} ${tc.last_name}` : "—";
  };
  const subjectName = (id: string) => subjectsList.find(s => s.id === id)?.subject_name || "—";
  // Stable, extended subject palette: one distinct hue per subject ID.
  // The subject name text remains untouched; only the timetable card is tinted.
  const subjectColor = (id: string): string => {
    const orderedIds = subjectsList.map((s: any) => String(s.id)).sort((a: string, b: string) => a.localeCompare(b));
    let index = orderedIds.indexOf(String(id));
    if (index < 0) index = 0;
    // Golden-angle spacing keeps a large number of subjects visually distinct.
    const hue = (index * 137.508 + 202) % 360;
    return `hsl(${hue.toFixed(1)}, 84%, ${darkMode ? '68%' : '43%'})`;
  };

  // Use color-mix instead of appending hex alpha to HSL (which produces an
  // invalid CSS color). Dark mode gets a vivid neon glow; light mode gets a
  // clean, clearly highlighted pastel card. Text colors are deliberately not set.
  const subjectCardStyle = (id: string): React.CSSProperties => {
    const accent = subjectColor(id);
    return darkMode ? {
      backgroundColor: `color-mix(in srgb, ${accent} 23%, #0B1120)`,
      borderColor: `color-mix(in srgb, ${accent} 72%, #334155)`,
      boxShadow: `0 0 16px color-mix(in srgb, ${accent} 48%, transparent), 0 0 30px color-mix(in srgb, ${accent} 20%, transparent), inset 0 0 14px color-mix(in srgb, ${accent} 15%, transparent)`,
    } : {
      backgroundColor: `color-mix(in srgb, ${accent} 15%, #FFFFFF)`,
      borderColor: `color-mix(in srgb, ${accent} 58%, #CBD5E1)`,
      boxShadow: `0 2px 12px color-mix(in srgb, ${accent} 24%, transparent), inset 0 0 0 1px color-mix(in srgb, ${accent} 10%, transparent)`,
    };
  };

  /* ---------------- clash detection ---------------- */
  const timeToMinutes = (value?: string | null) => {
    if (!value) return null;
    const [hours, minutes] = String(value).slice(0, 5).split(':').map(Number);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
    return hours * 60 + minutes;
  };

  const timesOverlap = (aStart?: string | null, aEnd?: string | null, bStart?: string | null, bEnd?: string | null) => {
    const a = timeToMinutes(aStart);
    const b = timeToMinutes(aEnd);
    const c = timeToMinutes(bStart);
    const d = timeToMinutes(bEnd);
    if (a === null || b === null || c === null || d === null) return true;
    return a < d && c < b;
  };

  const findConflict = (
    day: string,
    period: number,
    teacherId: string,
    excludeId?: string,
    startTime?: string,
    endTime?: string
  ) => {
    if (!teacherId) return null;
    return allSlots.find(slot =>
      slot.day_of_week === day &&
      slot.teacher_id === teacherId &&
      slot.id !== excludeId &&
      (slot.period_number === period ||
        timesOverlap(startTime, endTime, slot.start_time, slot.end_time))
    );
  };

  const liveConflict = editing
    ? findConflict(formDay, formPeriod, formTeacher, editing.existing?.id, formStart, formEnd)
    : null;

  const classAssignments = useMemo(
    () => teacherSubjectsList.filter(ts => ts.class_id === activeClassId),
    [teacherSubjectsList, activeClassId]
  );

  const eligibleSubjects = useMemo(() => {
    const normalize = (value: any) => String(value ?? '').trim().replace(/^0+/, '') || '0';
    const gradeSubjectIds = new Set(
      gradeSubjectsList
        .filter(gs => normalize(gs.grade) === normalize(selectedGrade))
        .map(gs => gs.subject_id)
        .filter(Boolean)
    );
    return subjectsList.filter(subject => gradeSubjectIds.has(subject.id));
  }, [gradeSubjectsList, selectedGrade, subjectsList]);

  const eligibleTeachers = useMemo(() => {
    if (!formSubject) return [];
    const assignedTeacherIds = new Set(
      classAssignments
        .filter(ts => ts.subject_id === formSubject)
        .map(ts => ts.teacher_id)
    );
    return teachersList.filter(teacher => assignedTeacherIds.has(teacher.id));
  }, [formSubject, classAssignments, teachersList]);

  /* ---------------- editor ---------------- */
  const openEditor = (day: string, period: number) => {
    const existing = slotFor(day, period);
    setEditing({ day, period, existing });
    setFormDay(existing?.day_of_week || day);
    setFormPeriod(Number(existing?.period_number || period));
    setFormSubject(existing?.subject_id || "");
    setFormTeacher(existing?.teacher_id || "");
    setFormStart(existing?.start_time?.slice(0, 5) || defaultTimes[period]?.start || "");
    setFormEnd(existing?.end_time?.slice(0, 5) || defaultTimes[period]?.end || "");
  };

  const closeEditor = () => { setEditing(null); setFormSubject(""); setFormTeacher(""); setFormDay(workingDays[0] || "Monday"); setFormPeriod(1); };

  const cancelSwap = () => { setSwapMode(false); setSwapFirst(null); };

  const chooseSwapSlot = async (day: string, period: number) => {
    if (!swapMode || swapping) return;
    const slot = slotFor(day, period);
    if (!slot) {
      flash('error', language === 'so' ? 'Swap waxaa lagu sameeyaa laba period oo cashar ku jiro.' : language === 'am' ? 'ለመቀያየር ሁለቱም ክፍለ ጊዜዎች ትምህርት ሊኖራቸው ይገባል።' : 'Choose two occupied periods to swap.');
      return;
    }
    if (!swapFirst) {
      setSwapFirst({ day, period, slot });
      return;
    }
    if (swapFirst.slot.id === slot.id) { setSwapFirst(null); return; }
    if (!online) { flash('error', t.offlineTitle); return; }

    const first = swapFirst.slot;
    const second = slot;
    const firstTargetStart = defaultTimes[period]?.start || second.start_time;
    const firstTargetEnd = defaultTimes[period]?.end || second.end_time;
    const secondTargetStart = defaultTimes[swapFirst.period]?.start || first.start_time;
    const secondTargetEnd = defaultTimes[swapFirst.period]?.end || first.end_time;
    const clashes = [
      { teacher: first.teacher_id, day, period, start: firstTargetStart, end: firstTargetEnd, own: first.id },
      { teacher: second.teacher_id, day: swapFirst.day, period: swapFirst.period, start: secondTargetStart, end: secondTargetEnd, own: second.id },
    ].filter(x => x.teacher).map(x => allSlots.find(other =>
      other.teacher_id === x.teacher && other.id !== first.id && other.id !== second.id &&
      other.day_of_week === x.day && (Number(other.period_number) === x.period || timesOverlap(x.start, x.end, other.start_time, other.end_time))
    )).filter(Boolean);
    if (clashes.length) {
      cancelSwap();
      flash('error', language === 'so' ? 'Swap lama samayn karo: macallin ayaa ku dhacaya jadwal fasal kale.' : language === 'am' ? 'መቀያየሩ አይቻልም፤ የአስተማሪ የጊዜ ግጭት አለ።' : 'Swap blocked: a teacher would have a timetable conflict in another class.');
      return;
    }

    setSwapping(true);
    try {
      const temp = await supabase.from('timetables').update({ period_number: 999 }).eq('id', first.id);
      if (temp.error) throw temp.error;
      const moveSecond = await supabase.from('timetables').update({
        day_of_week: first.day_of_week, period_number: first.period_number,
        start_time: first.start_time, end_time: first.end_time,
      }).eq('id', second.id);
      if (moveSecond.error) {
        await supabase.from('timetables').update({ day_of_week: first.day_of_week, period_number: first.period_number, start_time: first.start_time, end_time: first.end_time }).eq('id', first.id);
        throw moveSecond.error;
      }
      const moveFirst = await supabase.from('timetables').update({
        day_of_week: second.day_of_week, period_number: second.period_number,
        start_time: second.start_time, end_time: second.end_time,
      }).eq('id', first.id);
      if (moveFirst.error) {
        await supabase.from('timetables').update({ day_of_week: second.day_of_week, period_number: second.period_number, start_time: second.start_time, end_time: second.end_time }).eq('id', first.id);
        await supabase.from('timetables').update({ day_of_week: first.day_of_week, period_number: first.period_number, start_time: first.start_time, end_time: first.end_time }).eq('id', second.id);
        throw moveFirst.error;
      }
      cancelSwap();
      flash('success', language === 'so' ? 'Labadii cashar si guul leh ayay isu beddeleen.' : language === 'am' ? 'ሁለቱ ትምህርቶች በተሳካ ሁኔታ ተቀያይረዋል።' : 'The two lessons were swapped successfully.');
      await loadScheduleData();
    } catch (err: any) {
      flash('error', err?.message || 'Swap failed.');
      await loadScheduleData();
    } finally { setSwapping(false); }
  };

  const flash = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const normalizeGrade = (value: any) => String(value ?? '').trim().replace(/^0+/, '') || '0';
  const frequencyKey = (grade: string, subjectId: string) => `${normalizeGrade(grade)}::${subjectId}`;

  const activeSchoolClasses = useMemo(
    () => classesList.filter(c => String(c.status ?? 'active').toLowerCase() !== 'inactive'),
    [classesList]
  );

  const generationClasses = classesInGrade;

  const generationGrades = useMemo(() => {
    const labels = new Set(generationClasses.map(getGradeLabel));
    return Array.from(labels);
  }, [generationClasses]);

  const curriculumForGrade = (grade: string) => {
    const normalize = (v: any) => String(v ?? '').trim().replace(/^0+/, '') || '0';
    return Array.from(new Set(gradeSubjectsList
      .filter(gs => normalize(gs.grade) === normalize(grade))
      .map(gs => gs.subject_id).filter(Boolean)));
  };

  const openGenerateSetup = () => {
    if (!online) {
      flash('error', language === 'so' ? 'Generation wuxuu u baahan yahay internet si xogta dugsiga oo dhan loo xaqiijiyo.' : language === 'am' ? 'ሙሉ የትምህርት ቤት መረጃን ለማረጋገጥ ኢንተርኔት ያስፈልጋል።' : 'Generation requires internet so the full school data can be validated.');
      return;
    }
    if (!activeSchoolClasses.length) {
      flash('error', language === 'so' ? 'Fasallo firfircoon lagama helin dugsigan.' : 'No active classes were found for this school.');
      return;
    }
    if (!selectedGrade || !generationClasses.length) {
      flash('error', language === 'so' ? 'Fadlan dooro Grade ama All Grades.' : 'Please select a grade or All Grades.');
      return;
    }
    const classIds = generationClasses.map(c => c.id);
    const grades = Array.from(new Set(generationClasses.map(getGradeLabel)));
    const subjectIds = Array.from(new Set(grades.flatMap(curriculumForGrade)));
    if (!subjectIds.length) {
      flash('error', language === 'so' ? 'Maado lagama helin grade_subjects. Hubi curriculum-ka.' : language === 'am' ? 'በ grade_subjects ውስጥ ትምህርት አልተገኘም።' : 'No subjects were found in grade_subjects. Check the grade curriculum.');
      return;
    }
    setGenerationTargetClassIds(classIds);
    setWeeklyFrequency(prev => {
      const next = { ...prev };
      grades.forEach(grade => curriculumForGrade(grade).forEach(id => {
        const key = frequencyKey(grade, id);
        if (!Number.isFinite(next[key]) || next[key] < 0) next[key] = 5;
      }));
      return next;
    });
    setShowGenerateSetup(true);
  };

  const generateAutomatic = () => {
    const targetClasses = generationClasses;
    if (!targetClasses.length || !generationTargetClassIds.length) return;
    const targetIds = new Set(generationTargetClassIds);
    const grades = Array.from(new Set(targetClasses.map(getGradeLabel)));
    const curriculumByGrade = new Map<string, string[]>();
    grades.forEach(grade => curriculumByGrade.set(grade, curriculumForGrade(grade)));
    const missing = grades.filter(g => !(curriculumByGrade.get(g) || []).length);
    if (missing.length) {
      flash('error', language === 'so' ? `Grade-yadan maadooyin kuma jiraan grade_subjects: ${missing.join(', ')}` : `No grade_subjects curriculum found for: ${missing.join(', ')}`);
      return;
    }
    const totalSlotsPerClass = workingDays.length * periodsCount;
    for (const grade of grades) {
      const sum = (curriculumByGrade.get(grade) || []).reduce((n, id) => n + Math.max(0, Math.floor(Number(weeklyFrequency[frequencyKey(grade, id)] ?? 0))), 0);
      if (sum > totalSlotsPerClass) {
        flash('error', language === 'so' ? `Grade ${grade}: ${sum} periods ayaa ka badan ${totalSlotsPerClass} boos ee usbuuca.` : `Grade ${grade}: ${sum} periods exceed the ${totalSlotsPerClass} available weekly slots.`);
        return;
      }
      if (sum === 0) {
        flash('error', language === 'so' ? `Grade ${grade}: geli tirada weekly periods ee maadooyinka.` : `Grade ${grade}: enter weekly periods for its subjects.`);
        return;
      }
    }

    setAutoGenerating(true);
    const planned: any[] = [];
    const unscheduled: string[] = [];
    const existingOther = allSlots.filter(slot => !targetIds.has(slot.class_id));
    const booked = [...existingOther];
    const teacherCanUse = (teacherId: string, day: string, period: number, start: string, end: string) =>
      !teacherId || !booked.some(s => s.teacher_id === teacherId && s.day_of_week === day &&
        (Number(s.period_number) === period || timesOverlap(start, end, s.start_time, s.end_time)));

    for (const cls of targetClasses) {
      const grade = getGradeLabel(cls);
      const subjectIds = curriculumByGrade.get(grade) || [];
      const classQueue: string[] = [];
      const counts = new Map<string, number>();
      subjectIds.forEach(id => counts.set(id, Math.max(0, Math.floor(Number(weeklyFrequency[frequencyKey(grade, id)] ?? 0)))));
      while ([...counts.values()].some(v => v > 0)) {
        subjectIds.forEach(id => { const left = counts.get(id) || 0; if (left > 0) { classQueue.push(id); counts.set(id, left - 1); } });
      }
      const classAssignments = teacherSubjectsList.filter(a => a.class_id === cls.id && subjectIds.includes(a.subject_id));
      const cells = workingDays.flatMap(day => periods.map(period => ({ day, period, times: defaultTimes[period] }))).filter(x => x.times);
      const offset = (targetClasses.indexOf(cls) * 3) % Math.max(1, cells.length);
      const orderedCells = cells.map((_, i) => cells[(i + offset) % cells.length]);
      const usedCells = new Set<string>();
      for (const subjectId of classQueue) {
        const assignments = classAssignments.filter(a => a.subject_id === subjectId && a.teacher_id);
        let placed = false;
        for (const cell of orderedCells) {
          const cellKey = `${cell.day}|${cell.period}`;
          if (usedCells.has(cellKey)) continue;
          const available = assignments.find(a => teacherCanUse(a.teacher_id, cell.day, cell.period, cell.times.start, cell.times.end));
          const chosenTeacher = available?.teacher_id || null;
          const row = {
            school_id: schoolId, school_branch_id: cls.school_branch_id || null,
            class_id: cls.id, subject_id: subjectId, teacher_id: chosenTeacher,
            day_of_week: cell.day, period_number: cell.period,
            start_time: cell.times.start, end_time: cell.times.end,
            _className: cls.class_name, _subjectName: subjectName(subjectId),
            _teacherName: chosenTeacher ? teacherName(chosenTeacher) : '—',
          };
          planned.push(row);
          if (chosenTeacher) booked.push(row);
          usedCells.add(cellKey);
          placed = true;
          break;
        }
        if (!placed) unscheduled.push(`${cls.class_name}: ${subjectName(subjectId)}`);
      }
    }
    setAutoGenerating(false);
    if (!planned.length) {
      flash('error', language === 'so' ? 'Jadwal lama abuuri karin. Hubi weekly periods iyo settings.' : 'No timetable could be generated. Check weekly frequencies and settings.');
      return;
    }
    setAutoPreview(planned);
    setShowGenerateSetup(false);
    if (unscheduled.length) flash('error', `${language === 'so' ? 'Casharro boos waayay' : 'Lessons without available slots'}: ${unscheduled.slice(0, 6).join(' • ')}${unscheduled.length > 6 ? ` (+${unscheduled.length - 6})` : ''}`);
  };

  const saveAutomatic = async () => {
    if (!autoPreview?.length || !online) return;
    setAutoGenerating(true);
    try {
      const targetIds = generationTargetClassIds;
      if (!targetIds.length) throw new Error('No target classes selected.');
      const { error: deleteError } = await supabase.from('timetables').delete().eq('school_id', schoolId).in('class_id', targetIds);
      if (deleteError) throw deleteError;
      const payload = autoPreview.map(({ _className, _subjectName, _teacherName, ...row }) => row);
      const { error: insertError } = await supabase.from('timetables').insert(payload);
      if (insertError) throw insertError;
      setAutoPreview(null);
      flash('success', language === 'so' ? `Jadwalka waxaa loo keydiyay ${targetIds.length} fasal.` : `Timetable saved for ${targetIds.length} classes.`);
      await loadScheduleData();
    } catch (err: any) {
      flash('error', err?.message || 'Automatic timetable save failed.');
    } finally { setAutoGenerating(false); }
  };

  const handleSave = async () => {
    if (!online) {
      flash('error', language === 'so' ? 'Internet ayaa loo baahan yahay si jadwalka loo keydiyo.' : language === 'am' ? 'ሰሌዳውን ለማስቀመጥ ኢንተርኔት ያስፈልጋል።' : 'An internet connection is required to save timetable changes.');
      return;
    }
    if (!editing || !formSubject || !activeClassId) {
      flash('error', language === 'so'
        ? 'Fadlan dooro maadada.'
        : language === 'am'
        ? 'እባክዎ ትምህርት ይምረጡ።'
        : 'Please select a subject.');
      return;
    }

    const occupiedTarget = editing?.existing ? allSlots.find(slot => slot.class_id === activeClassId && slot.day_of_week === formDay && Number(slot.period_number) === Number(formPeriod) && slot.id !== editing.existing.id) : null;
    if (occupiedTarget) {
      flash('error', language === 'so' ? 'Period-ka cusub horay cashar ayuu u leeyahay. Marka hore booskaas bannee.' : language === 'am' ? 'የተመረጠው ክፍለ ጊዜ ተይዟል። መጀመሪያ ቦታውን ባዶ ያድርጉ።' : 'The destination period is occupied. Clear that slot before moving this lesson.');
      return;
    }

    if (liveConflict) {
      flash('error', language === 'so'
        ? `Isku dhac: ${teacherName(formTeacher)} wuxuu ku jiraa ${liveConflict.classes?.class_name || 'fasal kale'} isla waqtigaas.`
        : language === 'am'
        ? 'የአስተማሪ የጊዜ ግጭት ተገኝቷል።'
        : `Schedule conflict: ${teacherName(formTeacher)} is already assigned to ${liveConflict.classes?.class_name || 'another class'} at that time.`);
      return;
    }

    setSaving(true);
    try {
      const targetClass = classesList.find(c => c.id === activeClassId);
      const currentSchoolId = schoolId || targetClass?.school_id;
      const currentBranchId = targetClass?.school_branch_id || selectedBranchId || null;

      if (!currentSchoolId) { flash('error', "school_id lama helin."); setSaving(false); return; }

      if (formTeacher) {
        const { data: daySlots, error: daySlotsError } = await supabase
          .from('timetables')
          .select('id, class_id, teacher_id, period_number, start_time, end_time, classes ( class_name )')
          .eq('school_id', currentSchoolId)
          .eq('day_of_week', formDay)
          .eq('teacher_id', formTeacher);

        if (daySlotsError) throw daySlotsError;
        const databaseConflict = (daySlots || []).find(slot =>
          slot.id !== editing.existing?.id &&
          (slot.period_number === formPeriod ||
            timesOverlap(formStart, formEnd, slot.start_time, slot.end_time))
        );

        if (databaseConflict) {
          throw new Error(language === 'so'
            ? `Isku dhac: macallinku wuxuu hore ugu jadwalsan yahay ${databaseConflict.classes?.class_name || 'fasal kale'} isla waqtigaas.`
            : `Schedule conflict: this teacher is already assigned to ${databaseConflict.classes?.class_name || 'another class'} at that time.`);
        }
      }

      const payload: any = {
        school_id: currentSchoolId,
        school_branch_id: currentBranchId,
        class_id: activeClassId,
        subject_id: formSubject,
        teacher_id: formTeacher || null,
        day_of_week: formDay,
        period_number: formPeriod,
        start_time: formStart,
        end_time: formEnd,
      };

      let error;
      if (editing.existing) {
        ({ error } = await supabase.from('timetables').update(payload).eq('id', editing.existing.id));
      } else {
        const { data: dup } = await supabase
          .from('timetables').select('id')
          .eq('class_id', activeClassId)
          .eq('day_of_week', formDay)
          .eq('period_number', formPeriod)
          .maybeSingle();

        if (dup) ({ error } = await supabase.from('timetables').update(payload).eq('id', dup.id));
        else ({ error } = await supabase.from('timetables').insert([payload]));
      }

      if (error) throw error;
      flash('success', t.savedOk);
      closeEditor();
      void loadScheduleData();
    } catch (err: any) {
      console.error("Error saving timetable:", err.message);
      flash('error', err.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing?.existing) return;
    if (!online) {
      flash('error', language === 'so' ? 'Internet ayaa loo baahan yahay si jadwalka loo tirtiro.' : language === 'am' ? 'ሰሌዳውን ለመሰረዝ ኢንተርኔት ያስፈልጋል።' : 'An internet connection is required to delete timetable entries.');
      return;
    }
    setConfirmDelete(true);
  };

  const confirmDeleteSlot = async () => {
    const scheduleId = editing?.existing?.id;
    if (!scheduleId) {
      flash('error', language === 'so' ? 'Jadwal ID lama lama hayo. Xir modalka oo jadwalka dib u fur.' : 'Schedule ID is missing. Close and reopen the schedule editor.');
      setConfirmDelete(false);
      return;
    }
    if (!online) {
      flash('error', language === 'so' ? 'Internet ayaa loo baahan yahay si jadwalka loo tirtiro.' : 'An internet connection is required to delete timetable entries.');
      return;
    }

    setSaving(true);
    try {
      const { data: deletedRows, error } = await supabase
        .from('timetables')
        .delete()
        .eq('id', scheduleId)
        .select('id');

      if (error) {
        console.error('Supabase timetable delete error:', error);
        const details = [error.message, error.details, error.hint, error.code ? `Code: ${error.code}` : null]
          .filter(Boolean).join(' | ');
        throw new Error(details || 'Supabase rejected the delete request.');
      }

      if (!deletedRows || deletedRows.length === 0) {
        throw new Error(language === 'so'
          ? 'Jadwal lama tirtirin: ID-ga lama helin ama Supabase RLS policy ayaa ka hor istaagtay. Hubi jadwalka iyo DELETE policy-ga timetables table.'
          : 'No row was deleted. The schedule ID may be stale, or Supabase RLS DELETE policy may be blocking this operation. Check the row and timetables DELETE policy.');
      }

      setConfirmDelete(false);
      flash('success', t.deletedOk);
      closeEditor();
      await loadScheduleData();
    } catch (err: any) {
      console.error('Error deleting timetable:', err);
      flash('error', err?.message || 'Delete failed. Check Supabase permissions and try again.');
    } finally {
      setSaving(false);
    }
  };

  /* ---------------- styling ---------------- */
  const cardClassName = `relative min-w-0 rounded-2xl p-3.5 sm:p-5 lg:p-6 shadow-lg transition-all duration-300 backdrop-blur-md overflow-hidden ${
    darkMode
      ? 'bg-[#111827]/90 border border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,0.15)] text-[#F8FAFC]'
      : 'bg-white/95 border border-black/20 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.15)] text-black'
  }`;

  const inputClass = darkMode
    ? 'bg-[#1F2937] border-slate-700 text-white'
    : 'bg-white border-black text-black';

  const dayLabel = (d: string) => t[d.toLowerCase()] || d;

  if (loading) {
    const panel = darkMode ? "border-white/10 bg-[#151A24]/80" : "border-slate-200 bg-white/90";
    const line = darkMode ? "bg-slate-700/75" : "bg-slate-200";
    const soft = darkMode ? "bg-slate-800/75" : "bg-slate-100";
    return (
      <div className={`relative min-h-screen w-full max-w-none min-w-0 px-0 py-0.5 sm:px-0 sm:py-1 overflow-x-clip font-sans ${darkMode ? "bg-[#0B1120] text-white" : "bg-[#F8FAFC] text-slate-900"}`}>
        <NetworkSensor />
        <div className={`mx-0 my-0 w-full max-w-none min-w-0 space-y-4 sm:space-y-6 rounded-2xl sm:rounded-3xl border px-2 py-3 sm:px-4 sm:py-5 ${panel}`}>
          <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-500/15 pb-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className={`h-11 w-11 sm:h-12 sm:w-12 shrink-0 animate-pulse rounded-2xl ${line}`} />
              <div className="min-w-0 flex-1 space-y-2">
                <div className={`h-6 sm:h-7 w-56 max-w-full animate-pulse rounded-lg ${line}`} />
                <div className={`h-3 sm:h-3.5 w-80 max-w-full animate-pulse rounded-md ${soft}`} />
              </div>
            </div>
            <div className={`h-11 w-full sm:w-52 animate-pulse rounded-xl ${line}`} />
          </header>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className={`h-12 animate-pulse rounded-xl ${soft}`} />
            <div className={`h-12 animate-pulse rounded-xl ${soft}`} />
          </div>
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`h-10 w-20 shrink-0 animate-pulse rounded-xl ${line}`} />)}
          </div>
          <section className={`overflow-hidden rounded-2xl border p-3 sm:p-4 ${panel}`}>
            <div className="hidden md:grid grid-cols-6 gap-3 border-b border-slate-500/15 pb-4">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className={`h-4 animate-pulse rounded ${line}`} />)}
            </div>
            <div className="space-y-3 pt-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6 md:gap-3">
                  {Array.from({ length: 6 }).map((__, j) => <div key={j} className={`h-14 sm:h-16 animate-pulse rounded-xl ${soft}`} />)}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen w-full max-w-none min-w-0 px-0 py-0.5 sm:px-0 sm:py-1 transition-colors duration-300 overflow-x-clip font-sans ${
        darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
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

      <div className={`relative z-10 mx-0 my-0 w-full max-w-none min-w-0 px-2 py-3 sm:px-4 sm:py-5 rounded-2xl sm:rounded-3xl border shadow-sm overflow-hidden ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        <div className="space-y-4 sm:space-y-6 w-full min-w-0 relative z-10">
          <NetworkSensor />
          {/* Header — aligned with Financial Reports and Fees & Payments */}
          <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-700/20 pb-4">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`h-11 w-11 sm:h-12 sm:w-12 flex shrink-0 items-center justify-center rounded-2xl ${
                  darkMode
                    ? "bg-blue-500/15 text-blue-300 border border-blue-400/20"
                    : "bg-blue-100 text-blue-700 border border-blue-200"
                }`}
              >
                <CalendarDays size={22} />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-3xl font-black truncate">
                  {t.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5 line-clamp-2">
                  {t.subtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 shrink-0">
              <button type="button" onClick={openGenerateSetup} disabled={!online || loading || !generationClasses.length || !selectedGrade}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-lg shadow-cyan-600/25 transition cursor-pointer">
                <CalendarDays size={17} /> {language === 'so' ? 'Generate Timetable' : language === 'am' ? 'ሰሌዳ ፍጠር' : 'Generate Timetable'}
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/30 transition cursor-pointer shrink-0"
              >
                <Settings2 size={18} /> {t.settingsTitle}
              </button>
            </div>
          </div>
          {!online && (
            <div className={`flex min-w-0 items-start gap-3 rounded-2xl border p-3 sm:p-4 ${
              darkMode ? "border-amber-400/25 bg-amber-400/10 text-amber-200" : "border-amber-300 bg-amber-50 text-amber-900"
            }`}>
              <WifiOff size={19} className="mt-0.5 shrink-0 text-amber-500" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold">{t.offlineTitle}</p>
                <p className="mt-1 text-[11px] sm:text-xs leading-relaxed opacity-80">
                  {(classesList.length || allSlots.length) ? t.offlineMessage : t.noOfflineCache}
                </p>
              </div>
              <button type="button" onClick={() => { if (typeof navigator !== "undefined" && navigator.onLine) setOnline(true); else void loadScheduleData(); }} className="ml-auto shrink-0 rounded-lg border border-current/20 p-2 text-xs font-bold" aria-label={t.retry}>
                <RefreshCw size={15} />
              </button>
            </div>
          )}
          {/* Filters: Branch + Grade */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 min-w-0">
            {isOwnerOrAdmin && branchesList.length > 0 && (
              <div className={`${cardClassName} flex min-w-0 items-center gap-3 !p-3`}>
                <Building2 size={18} className="text-blue-600 shrink-0" />
                <select
                  value={selectedBranchId}
                  onChange={(e) => { setSelectedBranchId(e.target.value); setSelectedGrade(ALL_GRADES); setActiveClassId(''); }}
                  className={`w-full bg-transparent outline-none text-xs sm:text-sm font-bold cursor-pointer ${darkMode ? 'text-slate-200' : 'text-black'}`}
                >
                  <option value="" className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>
                    {t.allBranches}
                  </option>
                  {branchesList.map(b => (
                    <option key={b.id} value={b.id} className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>
                      {b.branch_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={`${cardClassName} flex min-w-0 items-center gap-3 !p-3`}>
              <GraduationCap size={18} className="text-blue-600 shrink-0" />
              <select
                value={selectedGrade}
                onChange={(e) => { setSelectedGrade(e.target.value); setActiveClassId(''); }}
                className={`w-full bg-transparent outline-none text-xs sm:text-sm font-bold cursor-pointer ${darkMode ? 'text-slate-200' : 'text-black'}`}
              >
                <option value="" className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>{t.selectGrade}</option>
                <option value={ALL_GRADES} className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>{language === 'so' ? 'Dhammaan Heerarka' : language === 'am' ? 'ሁሉም ደረጃዎች' : 'All Grades'}</option>
                {gradesList.map(g => (
                  <option key={g} value={g} className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Class tabs (e.g. 6A / 6B / 6C) */}
          {selectedGrade && classesInGrade.length > 0 && (
            <div className="flex min-w-0 max-w-full items-center justify-between gap-3 pb-1">
              <div className="flex min-w-0 max-w-full items-center gap-2 overflow-x-auto overscroll-x-contain">
                {classesInGrade.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setActiveClassId(c.id)}
                    className={`shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
                      activeClassId === c.id
                        ? 'bg-blue-600 text-white shadow-lg'
                        : darkMode
                        ? 'bg-slate-900 text-slate-400 border border-slate-800'
                        : 'bg-white text-black border border-black/20'
                    }`}
                  >
                    {c.class_name}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => { if (swapMode) cancelSwap(); else { setSwapMode(true); setSwapFirst(null); setMobileSelectedPeriod(null); } }} disabled={!online || !activeClassId}
                className={`shrink-0 flex items-center justify-center gap-2 px-3 sm:px-5 py-2 rounded-xl border font-bold text-xs sm:text-sm transition ${swapMode ? 'border-violet-500 bg-violet-600 text-white shadow-lg shadow-violet-600/25' : darkMode ? 'border-violet-400/30 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20' : 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100'} disabled:opacity-50`}>
                <ArrowLeftRight size={16} className={swapMode ? 'animate-pulse' : ''} />
                <span>{swapMode ? (language === 'so' ? 'Jooji Swap' : language === 'am' ? 'ልውውጡን አቁም' : 'Cancel Swap') : (language === 'so' ? 'Swap Periods' : language === 'am' ? 'ክፍለ ጊዜ ቀይር' : 'Swap Periods')}</span>
              </button>
            </div>
          )}

          {/* Timetable grid */}
          {!selectedGrade || !activeClassId ? (
            <div className={`${cardClassName} text-center py-10 sm:py-14`}>
              <CalendarDays className="mx-auto mb-3 text-blue-500" size={40} />
              <p className={`text-sm font-semibold ${darkMode ? 'text-slate-400' : 'text-black/70'}`}>{t.pickGradeFirst}</p>
            </div>
          ) : (
            <>
              {hiddenCount > 0 && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold text-amber-500">
                  <AlertTriangle size={16} className="shrink-0" />
                  {String(t.hiddenSlots).replace("{n}", String(hiddenCount))}
                </div>
              )}

              {swapMode && (
                <div className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 text-xs font-bold ${darkMode ? 'border-violet-400/30 bg-violet-500/10 text-violet-200' : 'border-violet-200 bg-violet-50 text-violet-800'}`}>
                  <ArrowLeftRight size={18} className="shrink-0 animate-pulse" />
                  <span className="flex-1">{swapFirst ? (language === 'so' ? `Dooro period-ka labaad. Kan koowaad: ${dayLabel(swapFirst.day)} · P${swapFirst.period} — ${subjectName(swapFirst.slot.subject_id)}` : language === 'am' ? 'ሁለተኛውን ክፍለ ጊዜ ይምረጡ።' : `Select the second period. First: ${dayLabel(swapFirst.day)} · P${swapFirst.period} — ${subjectName(swapFirst.slot.subject_id)}`) : (language === 'so' ? 'Taabo period-ka koowaad, kadib taabo kan labaad si casharradu isu dhaafsadaan.' : language === 'am' ? 'የመጀመሪያውን ከዚያም ሁለተኛውን ክፍለ ጊዜ ይምረጡ።' : 'Tap the first period, then the second period to exchange the lessons.')}</span>
                  {swapping && <Loader2 size={16} className="animate-spin" />}
                </div>
              )}

              {/* Mobile: one day at a time, with touch-friendly period cards. */}
              <div className="md:hidden min-w-0 space-y-3">
                <div className="flex max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-1">
                  {workingDays.map(day => (
                    <button key={day} type="button" onClick={() => { setMobileDay(day); setMobileSelectedPeriod(null); }}
                      className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-extrabold ${
                        mobileDay === day ? "border-blue-600 bg-blue-600 text-white" :
                        darkMode ? "border-slate-700 bg-slate-900 text-slate-300" : "border-slate-200 bg-white text-slate-700"
                      }`}>
                      {dayLabel(day)}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  {periods.map(period => {
                    const slot = slotFor(mobileDay, period);
                    const conflict = slot ? findConflict(mobileDay, period, slot.teacher_id, slot.id, slot.start_time, slot.end_time) : null;
                    return (
                      <button key={`${mobileDay}-${period}`} type="button"
                        onClick={() => swapMode ? void chooseSwapSlot(mobileDay, period) : setMobileSelectedPeriod(period)} disabled={!online || swapping}
                        className={`relative w-full min-w-0 rounded-2xl border p-3 pr-11 text-left transition-all duration-300 ${swapFirst?.day === mobileDay && swapFirst?.period === period ? 'ring-2 ring-violet-500 scale-[1.015] animate-pulse' : mobileSelectedPeriod === period ? 'ring-2 ring-cyan-500 ring-offset-1' : ''} ${
                          slot ? conflict ? "border-rose-500/50 bg-rose-500/10" : "border-slate-300/40" :
                          darkMode ? "border-dashed border-slate-700 bg-slate-900/60" : "border-dashed border-slate-300 bg-white"
                        } disabled:cursor-not-allowed disabled:opacity-80`}
                        style={slot && !conflict ? subjectCardStyle(slot.subject_id) : undefined}>
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className={`text-[10px] font-black uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                              {t.period} {period} · {slot?.start_time?.slice(0, 5) || defaultTimes[period]?.start} – {slot?.end_time?.slice(0, 5) || defaultTimes[period]?.end}
                            </p>
                            {slot ? <>
                              <p className={`mt-1 truncate px-1 py-1 text-sm font-extrabold ${darkMode ? "text-slate-100" : "text-slate-900"}`}>{subjectName(slot.subject_id)}</p>
                              <p className={`mt-0.5 truncate text-xs ${darkMode ? "text-slate-400" : "text-slate-600"}`}>{teacherName(slot.teacher_id)}</p>
                              {conflict && <p className="mt-1 text-[10px] font-bold text-rose-500">{t.conflictWith}: {conflict.classes?.class_name || "—"}</p>}
                            </> : <p className="mt-1 text-xs font-semibold text-slate-500">{online ? t.addSlot : t.offlineTitle}</p>}
                          </div>
                          <span className={`absolute right-2 top-2 z-20 inline-flex h-7 w-7 items-center justify-center rounded-lg border backdrop-blur-md transition-all duration-300 ${darkMode ? 'border-violet-300/50 bg-[#090D1B]/95 text-violet-200 shadow-[0_0_14px_rgba(139,92,246,0.55)] hover:shadow-[0_0_20px_rgba(139,92,246,0.8)]' : 'border-violet-300 bg-white/95 text-violet-700 shadow-md hover:bg-violet-50'} ${swapMode ? 'ring-2 ring-violet-400/70 animate-pulse' : ''}`} title={language === 'so' ? 'Swap period-kan' : 'Swap this period'} onClick={(e) => { e.stopPropagation(); if (!online || !slot || swapping) return; if (!swapMode) { setSwapMode(true); setSwapFirst({ day: mobileDay, period, slot }); setMobileSelectedPeriod(null); } else { void chooseSwapSlot(mobileDay, period); } }}><ArrowLeftRight size={15} /></span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {mobileSelectedPeriod !== null && !swapMode && (
                  <div className={`sticky bottom-2 z-20 flex items-center justify-between gap-3 rounded-2xl border p-3 shadow-xl ${darkMode ? 'border-slate-700 bg-[#111827]' : 'border-slate-200 bg-white'}`}>
                    <div className="min-w-0 text-xs font-semibold">{t.period} {mobileSelectedPeriod} · {slotFor(mobileDay, mobileSelectedPeriod) ? subjectName(slotFor(mobileDay, mobileSelectedPeriod)!.subject_id) : t.addSlot}</div>
                    <button type="button" disabled={!online} onClick={() => openEditor(mobileDay, mobileSelectedPeriod)} className="shrink-0 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-extrabold text-white">{slotFor(mobileDay, mobileSelectedPeriod) ? t.editSlot : t.addSlot}</button>
                  </div>
                )}
              </div>

              {/* Tablet / desktop: complete weekly timetable. */}
              <div className={`${cardClassName} hidden md:block !p-0 min-w-0`}>
                <div className="w-full min-w-0 overflow-hidden">
                  <table className="w-full table-fixed border-collapse">
                    <thead>
                      <tr className={darkMode ? 'bg-slate-950/60' : 'bg-slate-100'}>
                        <th className={`w-[68px] px-1 py-2 sm:py-3 text-left text-[10px] sm:text-xs font-extrabold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.period}</th>
                        {workingDays.map(day => (
                          <th key={day} className={`px-1 py-3 text-center text-[10px] sm:text-xs font-extrabold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-black'}`}>{dayLabel(day)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${darkMode ? 'divide-slate-800/60' : 'divide-black/10'}`}>
                      {periods.map(period => (
                        <React.Fragment key={period}>
                          <tr>
                            <td className="w-[68px] px-1 py-2 sm:py-3 align-top">
                              <div className="text-[11px] sm:text-sm font-black leading-tight">{t.period} {period}</div>
                              <div className="font-mono text-[10px] text-slate-500">{defaultTimes[period]?.start} – {defaultTimes[period]?.end}</div>
                            </td>
                            {workingDays.map(day => {
                              const slot = slotFor(day, period);
                              const conflict = slot ? findConflict(day, period, slot.teacher_id, slot.id, slot.start_time, slot.end_time) : null;
                              return (
                                <td key={day} className="px-0.5 sm:px-1 py-1.5 sm:py-2 align-top">
                                  <button type="button" onClick={(e) => { if (!online) return; if (swapMode) { void chooseSwapSlot(day, period); return; } if (e.ctrlKey || e.metaKey) openEditor(day, period); }} onContextMenu={(e) => { e.preventDefault(); if (online && !swapMode) openEditor(day, period); }} disabled={!online || swapping}
                                    title={swapMode ? (language === 'so' ? 'Taabo si aad u doorato swap' : 'Tap to select for swap') : (language === 'so' ? 'Right-click ama Ctrl/Cmd + click si aad wax uga beddesho' : language === 'am' ? 'ለማስተካከል Right-click ወይም Ctrl/Cmd + click ይጠቀሙ' : 'Right-click or Ctrl/Cmd + click to edit')}
                                    style={slot && !conflict ? subjectCardStyle(slot.subject_id) : undefined}
                                    className={`relative w-full min-w-0 min-h-[58px] rounded-lg sm:rounded-xl border p-1.5 sm:p-2 pr-7 text-left transition-all duration-300 disabled:cursor-not-allowed ${swapFirst?.day === day && swapFirst?.period === period ? 'ring-2 ring-violet-500 scale-[1.025] shadow-lg shadow-violet-500/20 animate-pulse' : ''} ${
                                      slot ? conflict ? 'border-rose-500/50 bg-rose-500/10' : '' :
                                      darkMode ? 'border-dashed border-slate-700 hover:border-blue-500/50 hover:bg-slate-800/40' : 'border-dashed border-black/30 hover:border-blue-500 hover:bg-blue-50/60'
                                    }`}>
                                    <span className={`absolute right-1 top-1 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md border backdrop-blur-md transition-all duration-300 ${darkMode ? 'border-violet-300/50 bg-[#090D1B]/95 text-violet-200 shadow-[0_0_13px_rgba(139,92,246,0.6)] hover:shadow-[0_0_19px_rgba(139,92,246,0.9)]' : 'border-violet-300 bg-white/95 text-violet-700 shadow-md hover:bg-violet-50'} ${swapMode ? 'ring-2 ring-violet-400/70 animate-pulse' : ''} ${slot ? '' : 'opacity-35'}`} title={slot ? (language === 'so' ? 'Swap period-kan' : 'Swap this period') : (language === 'so' ? 'Period-kan cashar kuma jiro' : 'Empty period')} onClick={(e) => { e.stopPropagation(); if (!online || !slot || swapping) return; if (!swapMode) { setSwapMode(true); setSwapFirst({ day, period, slot }); } else { void chooseSwapSlot(day, period); } }}><ArrowLeftRight size={12} /></span>
                                    {slot ? <>
                                      <p className={`break-words px-1 py-1 text-[10px] sm:text-xs font-extrabold leading-tight ${darkMode ? "text-slate-100" : "text-slate-900"}`}>{subjectName(slot.subject_id)}</p>
                                      <p className={`truncate text-[9px] sm:text-[11px] ${darkMode ? 'text-slate-400' : 'text-black/70'}`}>{teacherName(slot.teacher_id)}</p>
                                      {conflict && <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-rose-500"><AlertTriangle size={10} />{conflict.classes?.class_name}</p>}
                                      {swapMode && <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-black text-violet-600"><ArrowLeftRight size={11}/> {swapFirst?.day === day && swapFirst?.period === period ? (language === 'so' ? 'Doorashadii 1aad' : 'Selected 1st') : (language === 'so' ? 'Dooro' : 'Select')}</span>}
                                    </> : <span className="flex h-full items-center justify-center text-slate-500"><Plus size={16} /></span>}
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                          {period === breakAfter && (
                            <tr>
                              <td colSpan={workingDays.length + 1} className={`px-3 py-2 text-center text-[11px] font-extrabold uppercase tracking-wider ${darkMode ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-100 text-amber-800'}`}>
                                ☕ {t.breakLabel} · {breakMin} min · {defaultTimes[period]?.end} – {defaultTimes[period + 1]?.start}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Weekly frequency setup modal — frequency is held in component state only. */}
      {showGenerateSetup && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-sm">
          <div className={`w-full max-w-2xl max-h-[90dvh] overflow-hidden rounded-2xl border shadow-2xl ${darkMode ? 'bg-[#111827] border-cyan-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <header className="p-4 border-b border-slate-500/20 flex items-center justify-between">
              <div><h3 className="font-black text-base">{language === 'so' ? 'Deji inta jeer ee maadooyinka' : language === 'am' ? 'የሳምንት ትምህርት ብዛት ያዘጋጁ' : 'Set weekly subject frequency'}</h3>
                <p className="text-xs opacity-70 mt-1">{!selectedBranchId && selectedGrade === ALL_GRADES ? (language === 'so' ? 'Dugsiga oo dhan: All Branches + All Grades.' : language === 'am' ? 'መላው ትምህርት ቤት — ሁሉም ቅርንጫፎችና ደረጃዎች።' : 'Whole school: All Branches + All Grades.') : `${selectedBranchId ? (branchesList.find(b => String(b.id) === String(selectedBranchId))?.branch_name || '') : (language === 'so' ? 'Dhammaan laamaha' : 'All branches')} · ${selectedGrade === ALL_GRADES ? (language === 'so' ? 'Dhammaan heerarka' : language === 'am' ? 'ሁሉም ደረጃዎች' : 'All Grades') : `Grade ${selectedGrade}`}`}</p></div>
              <button type="button" onClick={() => setShowGenerateSetup(false)} className="p-2 rounded-lg hover:bg-slate-500/10"><X size={19}/></button>
            </header>
            <div className="p-4 overflow-y-auto max-h-[65dvh] space-y-4">
              {generationGrades.map(grade => {
                const ids = curriculumForGrade(grade);
                const total = ids.reduce((n,id) => n + Math.max(0, Math.floor(Number(weeklyFrequency[frequencyKey(grade, id)] ?? 0))), 0);
                return <section key={grade} className="rounded-xl border border-slate-500/20 p-3">
                  <div className="flex justify-between items-center mb-3"><h4 className="font-extrabold text-sm">Grade {grade}</h4><span className={`text-xs font-bold ${total > workingDays.length * periodsCount ? 'text-rose-500' : 'text-cyan-500'}`}>{total}/{workingDays.length * periodsCount} {language === 'so' ? 'period usbuucii' : language === 'am' ? 'በሳምንት ክፍለ ጊዜ' : 'weekly periods'}</span></div>
                  <div className="space-y-2">{ids.map(id => <div key={`${grade}-${id}`} className="flex items-center gap-3 justify-between"><span className="text-xs sm:text-sm font-semibold min-w-0 flex-1">{subjectName(id)}</span><div className="flex items-center gap-2"><button type="button" onClick={() => setWeeklyFrequency(p => ({...p,[frequencyKey(grade, id)]:Math.max(0,Number(p[frequencyKey(grade, id)] ?? 5)-1)}))} className="h-8 w-8 rounded-lg border border-slate-500/30 font-black">−</button><input type="number" min={0} max={workingDays.length * periodsCount} value={weeklyFrequency[frequencyKey(grade, id)] ?? 5} onChange={e => setWeeklyFrequency(p => ({...p,[frequencyKey(grade, id)]:Math.max(0,Math.min(workingDays.length * periodsCount,Number(e.target.value)||0))}))} className={`w-16 rounded-lg border px-2 py-2 text-center text-sm font-bold ${inputClass}`}/><button type="button" onClick={() => setWeeklyFrequency(p => ({...p,[frequencyKey(grade, id)]:Math.min(workingDays.length * periodsCount,Number(p[frequencyKey(grade, id)] ?? 5)+1)}))} className="h-8 w-8 rounded-lg border border-slate-500/30 font-black">+</button></div></div>)}</div>
                  {total > workingDays.length * periodsCount && <p className="mt-2 text-[11px] text-rose-500">{language === 'so' ? 'Tirada periods-ka way ka badan tahay boosaska usbuuca.' : 'Weekly frequency exceeds available slots.'}</p>}
                </section>;
              })}
              <p className="text-[11px] text-slate-500">{language === 'so' ? 'Tirooyinkan state-ka ayaa lagu hayaa, mana beddelayaan curriculum-ka database-ka. Maado macallin la’aan ahna waa la jadwalayn karaa.' : language === 'am' ? 'እነዚህ ቁጥሮች በstate ውስጥ ይቆያሉ፤ የdatabase curriculumን አይቀይሩም።' : 'These values stay in UI state and do not change the database curriculum. Subjects without assigned teachers can still be scheduled.'}</p>
            </div>
            <footer className="p-4 border-t border-slate-500/20 flex justify-end gap-2"><button type="button" onClick={() => setShowGenerateSetup(false)} className="px-4 py-2 rounded-xl border border-slate-500/30 text-xs font-bold">{t.cancel}</button><button type="button" onClick={generateAutomatic} disabled={autoGenerating || generationGrades.some(g => {const ids=curriculumForGrade(g);return ids.reduce((n,id)=>n+Math.max(0,Math.floor(Number(weeklyFrequency[frequencyKey(g, id)]??0))),0)>workingDays.length*periodsCount;})} className="px-5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold disabled:opacity-50">{language === 'so' ? 'Samee Preview' : language === 'am' ? 'ቅድመ እይታ ፍጠር' : 'Generate Preview'}</button></footer>
          </div>
        </div>
      , document.body)}

      {/* Automatic timetable preview modal */}
      {autoPreview && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-sm">
          <div className={`w-full max-w-4xl max-h-[90dvh] overflow-hidden rounded-2xl border shadow-2xl ${darkMode ? 'bg-[#111827] border-cyan-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <header className="flex items-center justify-between p-4 border-b border-slate-500/20">
              <div><h3 className="font-black text-base sm:text-lg">{!selectedBranchId && selectedGrade === ALL_GRADES ? (language === 'so' ? 'Automatic Timetable — Dugsiga oo dhan' : language === 'am' ? 'ሙሉ የትምህርት ቤት ሰሌዳ' : 'Automatic Timetable — Whole School') : `Automatic Timetable — ${selectedGrade === ALL_GRADES ? (language === 'so' ? 'Dhammaan Heerarka' : 'All Grades') : `Grade ${selectedGrade}`}`}</h3><p className="text-xs opacity-70 mt-1">{autoPreview.length} {language === 'so' ? 'cashar oo la jadwaleeyay · Isku dhaca macallimiinta waa la hubiyay' : language === 'am' ? 'የተመደቡ ትምህርቶች · የአስተማሪ ግጭት ተፈትሿል' : 'scheduled lessons · Teacher conflicts checked'}</p></div>
              <button type="button" onClick={() => setAutoPreview(null)} className="p-2 rounded-lg hover:bg-slate-500/10"><X size={20}/></button>
            </header>
            <div className="p-3 sm:p-4 overflow-y-auto max-h-[65dvh]">
              <div className="overflow-x-auto rounded-xl border border-slate-500/20"><table className="w-full text-xs sm:text-sm"><thead className="bg-blue-500/10"><tr>{(language === 'so' ? ['Fasal','Maalin','Period','Maado','Macallin','Waqti'] : language === 'am' ? ['ክፍል','ቀን','ክፍለ ጊዜ','ትምህርት','አስተማሪ','ሰዓት'] : ['Class','Day','Period','Subject','Teacher','Time']).map(x=><th key={x} className="p-2 text-left font-bold">{x}</th>)}</tr></thead><tbody>{autoPreview.map((row,i)=><tr key={`${row.class_id}-${row.day_of_week}-${row.period_number}-${i}`} className="border-t border-slate-500/10"><td className="p-2 font-bold">{row._className}</td><td className="p-2">{dayLabel(row.day_of_week)}</td><td className="p-2">{row.period_number}</td><td className="p-2">{row._subjectName}</td><td className="p-2">{row._teacherName}</td><td className="p-2 whitespace-nowrap">{row.start_time}–{row.end_time}</td></tr>)}</tbody></table></div>
              <p className="mt-3 text-[11px] text-amber-500">{!selectedBranchId && selectedGrade === ALL_GRADES ? (language === 'so' ? 'Digniin: Save wuxuu beddelayaa jadwalka dhammaan fasallada firfircoon ee dugsiga, branches iyo grades oo dhan.' : language === 'am' ? 'ማስጠንቀቂያ፦ በሁሉም ቅርንጫፎችና ደረጃዎች ያሉ ንቁ ክፍሎች ሰሌዳ ይተካል።' : 'Warning: Save replaces timetable entries for all active classes across every branch and grade.') : (language === 'so' ? 'Save wuxuu beddelayaa timetable-ka fasallada ku jira xulashada branch/grade-kan oo keliya.' : language === 'am' ? 'የተመረጡት ቅርንጫፍና ደረጃ ክፍሎች ብቻ ይቀየራሉ።' : 'Save replaces timetable entries only for the classes in the selected branch/grade filters.')}</p>
            </div>
            <footer className="flex justify-end gap-2 p-4 border-t border-slate-500/20"><button type="button" onClick={() => setAutoPreview(null)} className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-500/30">{t.cancel}</button><button type="button" onClick={saveAutomatic} disabled={autoGenerating || !online} className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold">{autoGenerating ? <Loader2 size={15} className="animate-spin"/> : <Check size={15} className="inline mr-1"/>}{language === 'so' ? 'Keydi Jadwalka' : language === 'am' ? 'ሰሌዳውን አስቀምጥ' : 'Save Timetable'}</button></footer>
          </div>
        </div>
      , document.body)}

      {/* App modal for alerts and delete confirmation (no browser alert/confirm) */}
      {(feedback || confirmDelete) && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-3 bg-black/65 backdrop-blur-sm">
          <div className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl ${darkMode ? 'bg-[#111827] border-blue-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex items-start gap-3"><div className={`rounded-xl p-2 ${confirmDelete ? 'bg-amber-500/10 text-amber-500' : feedback?.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>{confirmDelete ? <AlertTriangle size={20}/> : feedback?.type === 'success' ? <Check size={20}/> : <AlertTriangle size={20}/>}</div><div className="flex-1"><h3 className="font-black text-sm">{confirmDelete ? (language === 'so' ? 'Xaqiiji tirtirka' : 'Confirm deletion') : feedback?.type === 'success' ? (language === 'so' ? 'Guul' : 'Success') : (language === 'so' ? 'Digniin / Khalad' : 'Alert / Error')}</h3><p className="mt-2 text-xs sm:text-sm leading-relaxed">{confirmDelete ? t.deleteConfirm : feedback?.text}</p></div><button type="button" onClick={() => { setFeedback(null); setConfirmDelete(false); }} className="p-1 rounded-lg hover:bg-slate-500/10"><X size={18}/></button></div>
            <div className="flex justify-end gap-2 mt-5">{confirmDelete ? <><button type="button" onClick={() => setConfirmDelete(false)} className="px-4 py-2 rounded-xl border border-slate-500/30 text-xs font-bold">{t.cancel}</button><button type="button" onClick={confirmDeleteSlot} disabled={saving || !online} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center gap-2">{saving ? <Loader2 size={14} className="animate-spin"/> : <Trash2 size={14}/>} {saving ? (language === 'so' ? 'Waa la tirtirayaa...' : 'Deleting...') : t.delete}</button></> : <button type="button" onClick={() => setFeedback(null)} className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">OK</button>}</div>
          </div>
        </div>
      , document.body)}

      {/* ============ Slot editor modal ============ */}
      {editing && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className={`relative w-full max-w-md max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-2xl p-3 sm:p-6 shadow-2xl border my-auto space-y-4 ${
            darkMode ? 'bg-[#111827] border-blue-500/30 text-white' : 'bg-white border-black text-black font-semibold'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                {editing.existing ? t.editSlot : t.addSlot} — {dayLabel(formDay)}, {t.period} {formPeriod}
              </h3>
              <button onClick={closeEditor} className={darkMode ? "text-slate-400 hover:text-white" : "text-black hover:opacity-70"}>
                <X size={20} />
              </button>
            </div>

            {editing.existing && <p className="text-[11px] text-slate-500">{t.alreadySaved}</p>}

            <div className="grid grid-cols-2 gap-3">
              <div><label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{language === 'so' ? 'Maalinta cusub' : language === 'am' ? 'አዲስ ቀን' : 'Move to day'}</label>
                <select value={formDay} onChange={e => setFormDay(e.target.value)} className={`w-full px-3 py-2 rounded-xl text-xs font-bold border ${inputClass}`}>{workingDays.map(day => <option key={day} value={day}>{dayLabel(day)}</option>)}</select></div>
              <div><label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{language === 'so' ? 'Period-ka cusub' : language === 'am' ? 'አዲስ ክፍለ ጊዜ' : 'Move to period'}</label>
                <select value={formPeriod} onChange={e => { const p=Number(e.target.value); setFormPeriod(p); setFormStart(defaultTimes[p]?.start || formStart); setFormEnd(defaultTimes[p]?.end || formEnd); }} className={`w-full px-3 py-2 rounded-xl text-xs font-bold border ${inputClass}`}>{periods.map(p => <option key={p} value={p}>{t.period} {p}</option>)}</select></div>
            </div>

            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.subject}</label>
              <select
                value={formSubject}
                onChange={(e) => { setFormSubject(e.target.value); setFormTeacher(""); }}
                className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none cursor-pointer ${inputClass}`}
              >
                <option value="">{t.selectSubject}</option>
                {eligibleSubjects.map(s => <option key={s.id} value={s.id}>{s.subject_name}</option>)}
              </select>
              <p className="text-[10px] text-slate-500 mt-1">{t.oneSubjectNote}</p>
              {eligibleSubjects.length === 0 && (
                <p className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/10 p-2 text-[11px] font-semibold text-amber-500">
                  {language === "so" ? `Grade-kan (${selectedGrade}) ma laha maaddooyin ku jira grade_subjects. Ka hubi curriculum-ka Grade-ka.` : language === "am" ? "ለዚህ ደረጃ በ grade_subjects ውስጥ ትምህርቶች የሉም።" : `No subjects were found in grade_subjects for Grade ${selectedGrade}. Check the grade curriculum.`}
                </p>
              )}
            </div>

            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.teacher} ({language === 'so' ? 'Ikhtiyaari' : language === 'am' ? 'አማራጭ' : 'Optional'})</label>
              <select
                value={formTeacher}
                onChange={(e) => setFormTeacher(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none cursor-pointer ${inputClass}`}
              >
                <option value="">{t.selectTeacher}</option>
                {eligibleTeachers.map(tc => (
                  <option key={tc.id} value={tc.id}>{tc.first_name} {tc.last_name}</option>
                ))}
              </select>
              {formSubject && eligibleTeachers.length === 0 && (
                <p className="text-[11px] text-amber-500 mt-1">{t.noTeacherForSubject}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.startTime}</label>
                <input type="time" value={formStart} onChange={(e) => setFormStart(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none ${inputClass}`} />
              </div>
              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.endTime}</label>
                <input type="time" value={formEnd} onChange={(e) => setFormEnd(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none ${inputClass}`} />
              </div>
            </div>

            {liveConflict && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-500 text-xs flex items-start gap-2">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <span>
                  {t.conflictWarning}{" "}
                  <strong>{t.conflictWith}: {liveConflict.classes?.class_name || "—"}</strong>
                </span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              {editing.existing ? (
                <button onClick={handleDelete} disabled={saving || !online}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 cursor-pointer">
                  <Trash2 size={14} /> {t.delete}
                </button>
              ) : <span />}

              <div className="flex items-center gap-2">
                <button onClick={closeEditor}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    darkMode ? 'bg-slate-700/50 hover:bg-slate-700 text-slate-300' : 'bg-black text-white hover:bg-black/80'
                  }`}>
                  {t.cancel}
                </button>
                <button onClick={handleSave} disabled={!online || saving || !formSubject || !!liveConflict}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white transition cursor-pointer shadow-lg shadow-blue-600/20">
                  {saving ? <Loader2 className="animate-spin" size={14} /> : t.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      , document.body)}

      {/* ============ Period + working-days settings modal ============ */}
      {showSettings && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className={`w-full max-w-sm max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-2xl p-3 sm:p-6 shadow-2xl border space-y-4 my-auto ${
            darkMode ? 'bg-[#111827] border-blue-500/30 text-white' : 'bg-white border-black text-black font-semibold'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <Settings2 size={18} className="text-blue-600" /> {t.settingsTitle}
              </h3>
              <button onClick={() => setShowSettings(false)} className={darkMode ? "text-slate-400 hover:text-white" : "text-black hover:opacity-70"}>
                <X size={20} />
              </button>
            </div>

            {/* Working days: always 5 days, the other 2 are the weekend */}
            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.workingDays}</label>
              <p className="text-[11px] text-slate-500 mb-2">{t.fiveDaysNote}</p>
              <div className="grid grid-cols-1 gap-2">
                {PRESET_LABEL_KEYS.map(p => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setDayPreset(p.key)}
                    className={`px-3 py-2 rounded-xl text-left border transition cursor-pointer ${
                      dayPreset === p.key
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg'
                        : darkMode
                        ? 'bg-[#1F2937] border-slate-700 text-slate-300 hover:border-blue-500/50'
                        : 'bg-white border-black/30 text-black hover:border-blue-500'
                    }`}
                  >
                    <span className="block text-xs font-bold">{t[p.label]}</span>
                    <span className={`block text-[10px] font-semibold ${dayPreset === p.key ? 'text-blue-100' : 'text-slate-500'}`}>
                      {t.weekend}: {WEEKEND_BY_PRESET[p.key].map(dayLabel).join(" + ")}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.periodsCount}</label>
              <input type="number" min={1} max={6} value={periodsCount}
                onChange={(e) => setPeriodsCount(Math.max(1, Math.min(6, Number(e.target.value) || 1)))}
                className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${inputClass}`} />
            </div>

            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.firstStart}</label>
              <input type="time" value={firstStart} onChange={(e) => setFirstStart(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${inputClass}`} />
            </div>

            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.duration}</label>
              <input type="number" min={10} max={180} value={durationMin}
                onChange={(e) => setDurationMin(Number(e.target.value) || 45)}
                className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${inputClass}`} />
              <p className="text-[10px] text-slate-500 mt-1">{t.backToBackNote}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.breakMinutes}</label>
                <input type="number" min={0} max={90} value={breakMin}
                  onChange={(e) => setBreakMin(Math.max(0, Number(e.target.value) || 0))}
                  className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${inputClass}`} />
              </div>
              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.breakAfter}</label>
                <select value={breakAfter} onChange={(e) => setBreakAfterRaw(Number(e.target.value))}
                  className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none cursor-pointer ${inputClass}`}>
                  <option value={0}>{t.noBreak}</option>
                  {periods.slice(0, -1).map(p => (
                    <option key={p} value={p}>{t.period} {p}</option>
                  ))}
                </select>
              </div>
            </div>

            <button onClick={() => setShowSettings(false)}
              className="w-full px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer shadow-lg shadow-blue-600/20">
              {t.apply}
            </button>
          </div>
        </div>
      , document.body)}
    </div>
  );
}