import React, { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from "../lib/supabase";
import {
  Clock, Plus, Trash2, Loader2, X, MapPin, GraduationCap,
  AlertTriangle, Settings2, Check, CalendarDays
} from 'lucide-react';
import { useApp } from '../contexts/appContext';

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
    noTeacherForSubject: "Macallin uma qoran maadadan — dhammaan macallimiinta ayaa la tusayaa.",
    savedOk: "Jadwalka si guul leh ayaa loo keydiyay.",
    deletedOk: "Slot-ka waa la tirtiray.",
    deleteConfirm: "Ma hubtaa inaad tirtirto jadwalkaan?",
    settingsTitle: "Dejinta Period-yada & Maalmaha",
    periodsCount: "Tirada Period-yada Maalintii",
    firstStart: "Waqtiga Bilowga ee Period-ka 1-aad",
    duration: "Muddada Period Kasta (daqiiqo)",
    gap: "Nasashada u dhexeysa period-yada (daqiiqo)",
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
    noTeacherForSubject: "No teacher is assigned to this subject yet — showing all teachers.",
    savedOk: "Timetable slot saved successfully.",
    deletedOk: "Slot removed.",
    deleteConfirm: "Are you sure you want to delete this schedule?",
    settingsTitle: "Periods & Working Days",
    periodsCount: "Number of Periods per Day",
    firstStart: "Period 1 Start Time",
    duration: "Duration per Period (minutes)",
    gap: "Gap Between Periods (minutes)",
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
    noTeacherForSubject: "ለዚህ ትምህርት የተመደበ አስተማሪ የለም — ሁሉም አስተማሪዎች ይታያሉ።",
    savedOk: "ሰሌዳው ተቀምጧል።",
    deletedOk: "ክፍለ ጊዜው ተሰርዟል።",
    deleteConfirm: "ይህን ሰሌዳ መሰረዝ እርግጠኛ ነዎት?",
    settingsTitle: "ክፍለ ጊዜዎች እና የትምህርት ቀናት",
    periodsCount: "በቀን የሚኖሩ ክፍለ ጊዜያት ብዛት",
    firstStart: "የ1ኛ ክፍለ ጊዜ መጀመሪያ ሰዓት",
    duration: "የእያንዳንዱ ክፍለ ጊዜ ርዝመት (ደቂቃ)",
    gap: "በክፍለ ጊዜዎች መካከል ያለ እረፍት (ደቂቃ)",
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
  }
};

// A school week is always 5 working days; the other 2 days are the weekend.
const DAY_PRESETS: Record<string, string[]> = {
  mon_fri: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  sat_wed: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
  sun_thu: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
};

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
function buildDefaultTimes(count: number, firstStart: string, durationMin: number, gapMin: number) {
  const toMin = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const toHHMM = (n: number) => `${String(Math.floor(n / 60) % 24).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const out: Record<number, { start: string; end: string }> = {};
  let cursor = toMin(firstStart || "08:00");
  for (let p = 1; p <= count; p++) {
    out[p] = { start: toHHMM(cursor), end: toHHMM(cursor + durationMin) };
    cursor += durationMin + gapMin;
  }
  return out;
}

export function Schedule() {
  const { darkMode, language, schoolId, user } = useApp();
  const t = (translations as any)[language] || translations["en"];

  const [loading, setLoading] = useState(true);
  const [classesList, setClassesList] = useState<any[]>([]);
  const [subjectsList, setSubjectsList] = useState<any[]>([]);
  const [teachersList, setTeachersList] = useState<any[]>([]);
  const [teacherSubjectsList, setTeacherSubjectsList] = useState<any[]>([]);
  const [branchesList, setBranchesList] = useState<any[]>([]);

  // Whole-school (branch-scoped) slots — used for both the grid and clash checks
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
  const [periodsCount, setPeriodsCount] = useState<number>(savedRef.current.periodsCount ?? 6);
  const [firstStart, setFirstStart] = useState<string>(savedRef.current.firstStart ?? "08:00");
  const [durationMin, setDurationMin] = useState<number>(savedRef.current.durationMin ?? 45);
  const [gapMin, setGapMin] = useState<number>(savedRef.current.gapMin ?? 5);
  // Older saved settings may hold a preset that no longer exists (e.g. Mon–Sat) — fall back to Mon–Fri
  const [dayPreset, setDayPreset] = useState<string>(
    DAY_PRESETS[savedRef.current.dayPreset] ? savedRef.current.dayPreset : "mon_fri"
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        settingsKey,
        JSON.stringify({ periodsCount, firstStart, durationMin, gapMin, dayPreset })
      );
    } catch {
      /* storage unavailable — settings just won't persist */
    }
  }, [settingsKey, periodsCount, firstStart, durationMin, gapMin, dayPreset]);

  const workingDays = DAY_PRESETS[dayPreset] || DAY_PRESETS.mon_fri;

  const defaultTimes = useMemo(
    () => buildDefaultTimes(periodsCount, firstStart, durationMin, gapMin),
    [periodsCount, firstStart, durationMin, gapMin]
  );
  const periods = useMemo(() => Array.from({ length: periodsCount }, (_, i) => i + 1), [periodsCount]);

  // Slot editor
  const [editing, setEditing] = useState<{ day: string; period: number; existing?: any } | null>(null);
  const [formSubject, setFormSubject] = useState("");
  const [formTeacher, setFormTeacher] = useState("");
  const [formStart, setFormStart] = useState("");
  const [formEnd, setFormEnd] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isOwnerOrAdmin = user?.is_super_admin || user?.role?.name === 'owner' || user?.role?.name === 'super_admin' || !user?.branch_id;

  /* ---------------- data loading ---------------- */
  useEffect(() => {
    if (schoolId) fetchBranches();
  }, [schoolId]);

  useEffect(() => {
    fetchDropdownData();
    fetchTimetables();
  }, [schoolId, selectedBranchId]);

  const fetchBranches = async () => {
    const { data } = await supabase.from('school_branches').select('id, branch_name').eq('school_id', schoolId);
    if (data) setBranchesList(data);
  };

  const fetchDropdownData = async () => {
    try {
      let clsQuery = supabase.from('classes').select('id, class_name, grade, school_id, school_branch_id');
      let subQuery = supabase.from('subjects').select('id, subject_name, school_id');
      let tchQuery = supabase.from('teachers').select('id, first_name, last_name, school_id');
      const tsQuery = supabase.from('teacher_subjects').select('teacher_id, subject_id, class_id');

      if (schoolId) {
        clsQuery = clsQuery.eq('school_id', schoolId);
        subQuery = subQuery.eq('school_id', schoolId);
        tchQuery = tchQuery.eq('school_id', schoolId);
      }
      if (selectedBranchId) clsQuery = clsQuery.eq('school_branch_id', selectedBranchId);

      const [clsRes, subRes, tchRes, tsRes] = await Promise.all([clsQuery, subQuery, tchQuery, tsQuery]);
      if (clsRes.data) setClassesList(clsRes.data);
      if (subRes.data) setSubjectsList(subRes.data);
      if (tchRes.data) setTeachersList(tchRes.data);
      if (tsRes.data) setTeacherSubjectsList(tsRes.data);
    } catch (err) {
      console.error("Error fetching dropdown options:", err);
    }
  };

  const fetchTimetables = async () => {
    setLoading(true);
    try {
      // NOTE: clash checks must see the WHOLE school (a teacher can't be in
      // two branches' classes at once either), so we don't filter by branch here.
      let query = supabase
        .from('timetables')
        .select('id, class_id, subject_id, teacher_id, day_of_week, period_number, start_time, end_time, school_branch_id, classes ( class_name )');
      if (schoolId) query = query.eq('school_id', schoolId);

      const { data, error } = await query;
      if (error) { console.error("Error fetching timetables:", error.message); setAllSlots([]); }
      else if (data) setAllSlots(data);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- grade -> classes -> active tab ---------------- */
  const gradesList = useMemo(() => {
    const set = new Set<string>();
    classesList.forEach(c => { if (c.grade) set.add(c.grade); });
    return Array.from(set).sort();
  }, [classesList]);

  const classesInGrade = useMemo(
    () => classesList.filter(c => c.grade === selectedGrade),
    [classesList, selectedGrade]
  );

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

  /* ---------------- clash detection ----------------
     Case 1 (one teacher, two classes, same day+period): detected here,
     across the whole school.
     Case 2 (one class, two teachers/subjects, same period): impossible by
     construction — a cell always edits the ONE slot for (class, day, period),
     and the DB unique constraint backs that up. */
  const findConflict = (day: string, period: number, teacherId: string, excludeId?: string) => {
    if (!teacherId) return null;
    return allSlots.find(s =>
      s.day_of_week === day &&
      s.period_number === period &&
      s.teacher_id === teacherId &&
      s.class_id !== activeClassId &&
      s.id !== excludeId
    );
  };

  const liveConflict = editing
    ? findConflict(editing.day, editing.period, formTeacher, editing.existing?.id)
    : null;

  // Teachers assigned to this subject for this class (teacher_subjects),
  // falling back to everyone if none are assigned yet.
  const eligibleTeachers = useMemo(() => {
    if (!formSubject) return teachersList;
    const assigned = teacherSubjectsList
      .filter(ts => ts.subject_id === formSubject && ts.class_id === activeClassId)
      .map(ts => ts.teacher_id);
    return assigned.length === 0 ? teachersList : teachersList.filter(tc => assigned.includes(tc.id));
  }, [formSubject, teacherSubjectsList, teachersList, activeClassId]);

  /* ---------------- editor ---------------- */
  const openEditor = (day: string, period: number) => {
    const existing = slotFor(day, period);
    setEditing({ day, period, existing });
    setFormSubject(existing?.subject_id || "");
    setFormTeacher(existing?.teacher_id || "");
    setFormStart(existing?.start_time?.slice(0, 5) || defaultTimes[period]?.start || "");
    setFormEnd(existing?.end_time?.slice(0, 5) || defaultTimes[period]?.end || "");
  };

  const closeEditor = () => { setEditing(null); setFormSubject(""); setFormTeacher(""); };

  const flash = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSave = async () => {
    if (!editing || !formSubject || !activeClassId) return;
    setSaving(true);
    try {
      const targetClass = classesList.find(c => c.id === activeClassId);
      const currentSchoolId = schoolId || targetClass?.school_id;
      const currentBranchId = targetClass?.school_branch_id || selectedBranchId || null;

      if (!currentSchoolId) { flash('error', "school_id lama helin."); setSaving(false); return; }

      const payload: any = {
        school_id: currentSchoolId,
        school_branch_id: currentBranchId,
        class_id: activeClassId,
        subject_id: formSubject,
        teacher_id: formTeacher || null,
        day_of_week: editing.day,
        period_number: editing.period,
        start_time: formStart,
        end_time: formEnd,
      };

      let error;
      if (editing.existing) {
        ({ error } = await supabase.from('timetables').update(payload).eq('id', editing.existing.id));
      } else {
        // Re-check right before inserting (guards against a stale screen),
        // on top of the DB unique constraint.
        const { data: dup } = await supabase
          .from('timetables').select('id')
          .eq('class_id', activeClassId)
          .eq('day_of_week', editing.day)
          .eq('period_number', editing.period)
          .maybeSingle();

        if (dup) ({ error } = await supabase.from('timetables').update(payload).eq('id', dup.id));
        else ({ error } = await supabase.from('timetables').insert([payload]));
      }

      if (error) throw error;
      flash('success', t.savedOk);
      closeEditor();
      fetchTimetables();
    } catch (err: any) {
      console.error("Error saving timetable:", err.message);
      flash('error', err.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing?.existing) return;
    if (!window.confirm(t.deleteConfirm)) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('timetables').delete().eq('id', editing.existing.id);
      if (error) throw error;
      flash('success', t.deletedOk);
      closeEditor();
      fetchTimetables();
    } catch (err: any) {
      flash('error', err.message || "Failed to delete.");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------- styling ---------------- */
  const cardClassName = `relative rounded-2xl p-4 sm:p-6 shadow-2xl transition-all duration-300 backdrop-blur-md overflow-hidden ${
    darkMode
      ? 'bg-[#111827]/90 border border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,0.15)] text-[#F8FAFC]'
      : 'bg-white/95 border border-black/20 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.15)] text-black'
  }`;

  const inputClass = darkMode
    ? 'bg-[#1F2937] border-slate-700 text-white'
    : 'bg-white border-black text-black';

  const dayLabel = (d: string) => t[d.toLowerCase()] || d;

  return (
    <div
      className={`relative min-h-screen p-4 sm:p-6 md:p-8 space-y-6 transition-colors duration-300 overflow-x-hidden font-sans ${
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
   <div className={`w-full max-w-none p-6 sm:p-8 rounded-3xl border shadow-sm relative overflow-hidden ${
      darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
    }`}>

      <div className="relative z-10 space-y-6 max-w-7xl mx-auto w-full">

        {/* Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight flex items-center gap-2">
              <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
        darkMode
          ? "border-blue-400/20 bg-blue-500/10"
          : "border-blue-100 bg-blue-50"
      }`}
    > <Clock className="h-6 w-6 text-blue-500" /></div>
              <span className="truncate">{t.title}</span>
            </h1>
            <p className={`text-xs md:text-sm mt-1 font-semibold ${darkMode ? 'text-slate-400' : 'text-black'}`}>
              {t.subtitle}
            </p>
          </div>

          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/30 transition cursor-pointer shrink-0"
          >
            <Settings2 size={18} /> {t.settingsTitle}
          </button>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl border flex items-center gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
          }`}>
            {feedback.type === 'success' ? <Check size={18} /> : <AlertTriangle size={18} />}
            <span className="text-xs sm:text-sm font-semibold">{feedback.text}</span>
          </div>
        )}

        {/* Filters: Branch + Grade */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {isOwnerOrAdmin && branchesList.length > 0 && (
            <div className={`${cardClassName} flex items-center gap-3 !p-3`}>
              <MapPin size={18} className="text-blue-600 shrink-0" />
              <select
                value={selectedBranchId}
                onChange={(e) => { setSelectedBranchId(e.target.value); setSelectedGrade(""); }}
                className={`w-full bg-transparent outline-none text-xs sm:text-sm font-bold cursor-pointer ${darkMode ? 'text-slate-200' : 'text-black'}`}
              >
                <option value="" className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>
                  🌐 {t.branchSelector} ({t.allBranches})
                </option>
                {branchesList.map(b => (
                  <option key={b.id} value={b.id} className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>
                    {b.branch_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={`${cardClassName} flex items-center gap-3 !p-3`}>
            <GraduationCap size={18} className="text-blue-600 shrink-0" />
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className={`w-full bg-transparent outline-none text-xs sm:text-sm font-bold cursor-pointer ${darkMode ? 'text-slate-200' : 'text-black'}`}
            >
              <option value="" className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>{t.selectGrade}</option>
              {gradesList.map(g => (
                <option key={g} value={g} className={darkMode ? 'bg-[#111827] text-white' : 'bg-white text-black'}>{g}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Class tabs (e.g. 6A / 6B / 6C) */}
        {selectedGrade && classesInGrade.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {classesInGrade.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveClassId(c.id)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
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
        )}

        {/* Timetable grid */}
        {!selectedGrade || !activeClassId ? (
          <div className={`${cardClassName} text-center py-14`}>
            <CalendarDays className="mx-auto mb-3 text-blue-500" size={40} />
            <p className={`text-sm font-semibold ${darkMode ? 'text-slate-400' : 'text-black/70'}`}>{t.pickGradeFirst}</p>
          </div>
        ) : loading ? (
          <div className={`${cardClassName} text-center py-14`}>
            <Loader2 className="animate-spin inline text-blue-600" size={28} />
          </div>
        ) : (
          <>
            {hiddenCount > 0 && (
              <div className="p-3 rounded-xl border bg-amber-500/10 border-amber-500/30 text-amber-500 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle size={16} className="shrink-0" />
                {String(t.hiddenSlots).replace("{n}", String(hiddenCount))}
              </div>
            )}

            <div className={`${cardClassName} !p-0`}>
              <div className="overflow-x-auto w-full">
                <table className="w-full border-collapse min-w-[760px]">
                  <thead>
                    <tr className={darkMode ? 'bg-slate-950/60' : 'bg-slate-100'}>
                      <th className={`py-3 px-3 text-left text-xs uppercase tracking-wider font-extrabold w-28 ${darkMode ? 'text-slate-400' : 'text-black'}`}>
                        {t.period}
                      </th>
                      {workingDays.map(day => (
                        <th key={day} className={`py-3 px-3 text-center text-xs uppercase tracking-wider font-extrabold ${darkMode ? 'text-slate-400' : 'text-black'}`}>
                          {dayLabel(day)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? 'divide-slate-800/60' : 'divide-black/10'}`}>
                    {periods.map(period => (
                      <tr key={period}>
                        <td className="py-3 px-3 align-top">
                          <div className="text-sm font-black">{t.period} {period}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {defaultTimes[period]?.start} – {defaultTimes[period]?.end}
                          </div>
                        </td>

                        {workingDays.map(day => {
                          const slot = slotFor(day, period);
                          const conflict = slot ? findConflict(day, period, slot.teacher_id, slot.id) : null;

                          return (
                            <td key={day} className="py-2 px-2 align-top">
                              <button
                                onClick={() => openEditor(day, period)}
                                className={`w-full min-h-[64px] rounded-xl border p-2 text-left transition cursor-pointer ${
                                  slot
                                    ? conflict
                                      ? 'bg-rose-500/10 border-rose-500/50 hover:border-rose-500'
                                      : 'bg-blue-500/10 border-blue-500/30 hover:border-blue-500'
                                    : darkMode
                                    ? 'border-dashed border-slate-700 hover:border-blue-500/50 hover:bg-slate-800/40'
                                    : 'border-dashed border-black/30 hover:border-blue-500 hover:bg-blue-50/60'
                                }`}
                              >
                                {slot ? (
                                  <>
                                    <p className="text-xs font-bold truncate">{subjectName(slot.subject_id)}</p>
                                    <p className={`text-[11px] truncate ${darkMode ? 'text-slate-400' : 'text-black/70'}`}>
                                      {teacherName(slot.teacher_id)}
                                    </p>
                                    {conflict && (
                                      <p className="text-[10px] text-rose-500 font-bold flex items-center gap-1 mt-1">
                                        <AlertTriangle size={10} /> {conflict.classes?.class_name}
                                      </p>
                                    )}
                                  </>
                                ) : (
                                  <span className="flex items-center justify-center h-full text-slate-500">
                                    <Plus size={16} />
                                  </span>
                                )}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ============ Slot editor modal ============ */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className={`relative w-full max-w-md rounded-2xl p-6 shadow-2xl border my-auto space-y-4 ${
            darkMode ? 'bg-[#111827] border-blue-500/30 text-white' : 'bg-white border-black text-black font-semibold'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                {editing.existing ? t.editSlot : t.addSlot} — {dayLabel(editing.day)}, {t.period} {editing.period}
              </h3>
              <button onClick={closeEditor} className={darkMode ? "text-slate-400 hover:text-white" : "text-black hover:opacity-70"}>
                <X size={20} />
              </button>
            </div>

            {editing.existing && <p className="text-[11px] text-slate-500">{t.alreadySaved}</p>}

            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.subject}</label>
              <select
                value={formSubject}
                onChange={(e) => { setFormSubject(e.target.value); setFormTeacher(""); }}
                className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none cursor-pointer ${inputClass}`}
              >
                <option value="">{t.selectSubject}</option>
                {subjectsList.map(s => <option key={s.id} value={s.id}>{s.subject_name}</option>)}
              </select>
              <p className="text-[10px] text-slate-500 mt-1">{t.oneSubjectNote}</p>
            </div>

            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.teacher}</label>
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
              {formSubject && eligibleTeachers.length === teachersList.length && (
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
                <button onClick={handleDelete} disabled={saving}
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
                <button onClick={handleSave} disabled={saving || !formSubject}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white transition cursor-pointer shadow-lg shadow-blue-600/20">
                  {saving ? <Loader2 className="animate-spin" size={14} /> : t.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ Period + working-days settings modal ============ */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className={`w-full max-w-sm rounded-2xl p-6 shadow-2xl border space-y-4 my-auto ${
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
              <input type="number" min={1} max={12} value={periodsCount}
                onChange={(e) => setPeriodsCount(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${inputClass}`} />
            </div>

            <div>
              <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.firstStart}</label>
              <input type="time" value={firstStart} onChange={(e) => setFirstStart(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${inputClass}`} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.duration}</label>
                <input type="number" min={10} max={180} value={durationMin}
                  onChange={(e) => setDurationMin(Number(e.target.value) || 45)}
                  className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${inputClass}`} />
              </div>
              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.gap}</label>
                <input type="number" min={0} max={60} value={gapMin}
                  onChange={(e) => setGapMin(Number(e.target.value) || 0)}
                  className={`w-full px-3 py-2 rounded-xl text-sm font-bold border outline-none ${inputClass}`} />
              </div>
            </div>

            <button onClick={() => setShowSettings(false)}
              className="w-full px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer shadow-lg shadow-blue-600/20">
              {t.apply}
            </button>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}