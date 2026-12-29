import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  PlusCircle,
  Search,
  MapPin,
  Trash2,
  Loader2,
  X,
  Tag,
  RefreshCw,
  CalendarDays,
  WifiOff,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import CalendarDatePicker from "../components/CalendarDatePicker";

type CalendarType = "ethiopian" | "gregorian";
type EventType = "exam" | "holiday" | "meeting" | "other";

interface SchoolCalendarEvent {
  id: string;
  school_id: string;
  school_branch_id?: string | null;
  title: string;
  event_type: EventType;
  event_date: string;
  location?: string | null;
  created_at?: string;
  source?: "calendar" | "exam" | "official";
  exam_id?: string;
}

const CACHE_PREFIX = "maamulx_school_calendar_v1";

const translations = {
  so: {
    title: "Jadwalka & Munaasabadaha Dugsiga",
    subtitle: "La soco imtixaannada, ciidaha, fasaxyada, iyo kulamada guud ee dugsiga",
    searchPlaceholder: "Ku raadi magaca munaasabadda ama goobta...",
    addEvent: "Ku Dar Munaasabad Cusub",
    eventName: "Magaca Dhacdada / Munaasabadda",
    eventType: "Nooca Dhacdada",
    eventDate: "Taariikhda",
    location: "Goobta / Fasal",
    actions: "Ficillada",
    save: "Keydso",
    saving: "Waa la keydinayaa...",
    cancel: "Jooji",
    modalTitle: "Diiwaangelinta Dhacdo Cusub",
    deleteConfirm: "Ma hubtaa inaad tirtirto dhacdadan?",
    exam: "Imtixaan",
    holiday: "Fasax",
    meeting: "Kulan",
    other: "Mid Kale",
    noEvents: "Munaasabad lama helin.",
    loading: "Xogta jadwalka waa la soo shubayaa...",
    holidays: "Maalmaha Fasaxa",
    noHolidays: "Ma jiraan maalmo fasax ah.",
    officialHoliday: "Fasax qaran oo otomaatig ah",
    officialHolidayHint: "Maalmahan qaranka si otomaatig ah ayaa loo soo bandhigayaa; uma baahna diiwaangelin.",
    calendarSystem: "Nooca kalandarka dugsiga",
    ethiopian: "Kalandarka Itoobiya",
    gregorian: "Kalandarka Miilaadiga",
    missingSchool: "School ID lagama helin profile-kaaga.",
    loadError: "Xogta jadwalka lama soo qaadi karin.",
    saveError: "Munaasabadda lama keydin karin.",
    deleteError: "Munaasabadda lama tirtiri karin.",
    refresh: "Cusboonaysii",
    offline: "Offline — xogta kaydsan ayaa la tusayaa.",
    eventDateHint: "Taariikhda waxaa loo kaydinayaa si waafaqsan database-ka; muuqaalka wuxuu raacayaa calendar-ka dugsiga.",
  },
  en: {
    title: "School Calendar & Events",
    subtitle: "Track exams, holidays, school events, and general meetings",
    searchPlaceholder: "Search by event name or location...",
    addEvent: "Add New Event",
    eventName: "Event Title",
    eventType: "Event Type",
    eventDate: "Date",
    location: "Location / Room",
    actions: "Actions",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    modalTitle: "Schedule New Event",
    deleteConfirm: "Are you sure you want to delete this event?",
    exam: "Exam",
    holiday: "Holiday",
    meeting: "Meeting",
    other: "Other",
    noEvents: "No calendar events found.",
    loading: "Loading school calendar...",
    holidays: "School Holidays",
    noHolidays: "No holidays found.",
    officialHoliday: "Automatic national holiday",
    officialHolidayHint: "National observances are shown automatically and do not need to be registered.",
    calendarSystem: "School calendar system",
    ethiopian: "Ethiopian Calendar",
    gregorian: "Gregorian Calendar",
    missingSchool: "Your profile is not linked to a school.",
    loadError: "Could not load school calendar data.",
    saveError: "Could not save the event.",
    deleteError: "Could not delete the event.",
    refresh: "Refresh",
    offline: "Offline — showing cached calendar data.",
    eventDateHint: "Dates are stored in the database date format; display follows the school's selected calendar.",
  },
  am: {
    title: "የትምህርት ቤት የቀን መቁጠሪያ እና ዝግጅቶች",
    subtitle: "ፈተናዎችን፣ በዓላትን፣ የትምህርት ቤት ዝግጅቶችን እና ስብሰባዎችን ይከታተሉ",
    searchPlaceholder: "በዝግጅት ስም ወይም ቦታ ይፈልጉ...",
    addEvent: "አዲስ ዝግጅት ጨምር",
    eventName: "የዝግጅቱ ርዕስ",
    eventType: "የዝግጅት ዓይነት",
    eventDate: "ቀን",
    location: "ቦታ / ክፍል",
    actions: "ድርጊቶች",
    save: "አስቀምጥ",
    saving: "በማስቀመጥ ላይ...",
    cancel: "ይቅር",
    modalTitle: "አዲስ ዝግጅት መዝግብ",
    deleteConfirm: "ይህን ዝግጅት መሰረዝ እርግጠኛ ነዎት?",
    exam: "ፈተና",
    holiday: "በዓል / ዕረፍት",
    meeting: "ስብሰባ",
    other: "ሌላ",
    noEvents: "ምንም ዝግጅት አልተገኘም።",
    loading: "የትምህርት ቤቱ ቀን መቁጠሪያ በመጫን ላይ...",
    holidays: "የትምህርት ቤት ዕረፍት ቀናት",
    noHolidays: "የዕረፍት ቀናት አልተገኙም።",
    officialHoliday: "በራስ-ሰር የሚታይ ብሔራዊ በዓል",
    officialHolidayHint: "ብሔራዊ በዓላት በራስ-ሰር ይታያሉ፤ መመዝገብ አያስፈልግም።",
    calendarSystem: "የትምህርት ቤቱ ቀን መቁጠሪያ",
    ethiopian: "የኢትዮጵያ ቀን መቁጠሪያ",
    gregorian: "የግሪጎሪያን ቀን መቁጠሪያ",
    missingSchool: "የትምህርት ቤት መለያ በመገለጫዎ ውስጥ አልተገኘም።",
    loadError: "የትምህርት ቤቱን ቀን መቁጠሪያ መጫን አልተቻለም።",
    saveError: "ዝግጅቱን ማስቀመጥ አልተቻለም።",
    deleteError: "ዝግጅቱን መሰረዝ አልተቻለም።",
    refresh: "አድስ",
    offline: "ከመስመር ውጭ — የተቀመጠው መረጃ እየታየ ነው።",
    eventDateHint: "ቀኖች በዳታቤዝ ቀን ቅርጸት ይቀመጣሉ፤ ማሳያው የትምህርት ቤቱን ካላንደር ይከተላል።",
  },
};

const getLocalToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const normalizeCalendarType = (value: unknown): CalendarType => {
  const normalized = String(value || "").trim().toLowerCase();
  return normalized.includes("gregorian") || normalized === "gre"
    ? "gregorian"
    : "ethiopian";
};

const formatCalendarDate = (isoDate: string, calendarType: CalendarType) => {
  if (!isoDate) return "—";
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return isoDate;
  try {
    const locale = calendarType === "ethiopian" ? "en-ET-u-ca-ethiopic" : "en-GB";
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return isoDate;
  }
};

// Ethiopian Nations, Nationalities and Peoples' Day is observed every year on
// 29 Hidar (Ethiopian month 3, day 29). It is generated locally and is never
// inserted into school_calendar, so schools do not need to register it.
const getEthiopianNationsDay = (gregorianYear: number): SchoolCalendarEvent | null => {
  try {
    const formatter = new Intl.DateTimeFormat("en-u-ca-ethiopic-nu-latn", {
      year: "numeric", month: "numeric", day: "numeric",
    });
    const start = new Date(gregorianYear, 9, 1);
    const end = new Date(gregorianYear + 1, 1, 1);
    for (const date = new Date(start); date < end; date.setDate(date.getDate() + 1)) {
      const parts = formatter.formatToParts(date);
      const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
      if (Number(values.month) === 3 && Number(values.day) === 29) {
        const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
        return {
          id: `official-ethiopian-nations-day-${gregorianYear}`,
          school_id: "official",
          title: "Ethiopian Nations, Nationalities and Peoples' Day (29 Hidar)",
          event_type: "holiday",
          event_date: iso,
          location: "National public observance",
        };
      }
    }
  } catch (error) {
    console.warn("Could not calculate Ethiopian national day:", error);
  }
  return null;
};

// Build fixed-date national holidays from both calendar systems.
// Ethiopian dates are converted to Gregorian DB dates using Intl's Ethiopic calendar.
const getAutomaticNationalHolidays = (gregorianYear: number): SchoolCalendarEvent[] => {
  const result: SchoolCalendarEvent[] = [];
  const fixedGregorian = [
    ["03-02", "Adwa Victory Day"],
    ["05-01", "International Workers' Day"],
    ["05-05", "Ethiopian Patriots' Victory Day"],
    ["05-28", "Downfall of the Derg / National Day"],
  ];
  fixedGregorian.forEach(([monthDay, title]) => result.push({
    id: `official-gregorian-${monthDay}-${gregorianYear}`,
    school_id: "official", title, event_type: "holiday",
    event_date: `${gregorianYear}-${monthDay}`,
    location: "Ethiopian national public holiday", source: "official",
  }));

  try {
    const formatter = new Intl.DateTimeFormat("en-u-ca-ethiopic-nu-latn", {
      year: "numeric", month: "numeric", day: "numeric",
    });
    const ethiopianFixed: Array<[number, number, string]> = [
      [1, 1, "Ethiopian New Year (1 Meskerem)"],
      [1, 17, "Finding of the True Cross / Meskel (17 Meskerem)"],
      [3, 29, "Ethiopian Nations, Nationalities and Peoples' Day (29 Hidar)"],
      [4, 29, "Ethiopian Christmas / Genna (29 Tahsas)"],
      [5, 11, "Ethiopian Epiphany / Timket (11 Tir)"],
    ];
    const start = new Date(gregorianYear, 0, 1);
    const end = new Date(gregorianYear + 1, 0, 1);
    for (const date = new Date(start); date < end; date.setDate(date.getDate() + 1)) {
      const values = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
      const match = ethiopianFixed.find(([month, day]) => Number(values.month) === month && Number(values.day) === day);
      if (match) {
        const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
        result.push({
          id: `official-ethiopian-${match[0]}-${match[1]}-${gregorianYear}`,
          school_id: "official", title: match[2], event_type: "holiday",
          event_date: iso, location: "Ethiopian national public observance", source: "official",
        });
      }
    }
  } catch (error) {
    console.warn("Could not calculate Ethiopian calendar holidays:", error);
  }

  // Islamic public holidays move each year. Umm al-Qura gives a useful
  // calculated date; the final Ethiopian observance can shift by a day
  // depending on the official moon-sighting announcement.
  try {
    const islamicFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
      year: "numeric", month: "numeric", day: "numeric",
    });
    const islamicFixed: Array<[number, number, string]> = [
      [10, 1, "Eid al-Fitr (estimated — confirm official date)"],
      [12, 10, "Eid al-Adha (estimated — confirm official date)"],
    ];
    const start = new Date(gregorianYear, 0, 1);
    const end = new Date(gregorianYear + 1, 0, 1);
    for (const date = new Date(start); date < end; date.setDate(date.getDate() + 1)) {
      const values = Object.fromEntries(islamicFormatter.formatToParts(date).map((part) => [part.type, part.value]));
      const match = islamicFixed.find(([month, day]) => Number(values.month) === month && Number(values.day) === day);
      if (match) {
        const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
        result.push({
          id: `official-islamic-${match[0]}-${gregorianYear}`,
          school_id: "official", title: match[2], event_type: "holiday",
          event_date: iso, location: "Calculated Islamic date; subject to official moon sighting", source: "official",
        });
      }
    }
  } catch (error) {
    console.warn("Could not calculate Islamic calendar holidays:", error);
  }
  return result;
};

export function Calendar() {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();
  const isDark = Boolean(darkMode);
  const t = translations[language as keyof typeof translations] || translations.so;

  const user = profile as any;
  const schoolId = user?.school_id || user?.business_id || null;
  const assignedBranchId = user?.school_branch_id || user?.branch_id || null;
  const roleName = String(
    Array.isArray(user?.roles)
      ? user.roles[0]?.name
      : user?.roles?.name || user?.role?.name || user?.role_name || ""
  ).toLowerCase().trim().replace(/[_-]+/g, " ");
  const isManager = roleName === "manager" || roleName === "school manager";

  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);
  const [calendarType, setCalendarType] = useState<CalendarType>("ethiopian");
  const [eventsList, setEventsList] = useState<SchoolCalendarEvent[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [holidaysExpanded, setHolidaysExpanded] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    event_type: "meeting" as EventType,
    event_date: getLocalToday(),
    location: "Main Hall",
  });

  const cacheKey = `${CACHE_PREFIX}_${schoolId || "no-school"}`;

  const readCache = useCallback(() => {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.events)) setEventsList(parsed.events);
      if (parsed.calendarType) setCalendarType(normalizeCalendarType(parsed.calendarType));
      return true;
    } catch (cacheError) {
      console.warn("Calendar cache read failed:", cacheError);
      return false;
    }
  }, [cacheKey]);

  const saveCache = useCallback((events: SchoolCalendarEvent[], type: CalendarType) => {
    try {
      localStorage.setItem(cacheKey, JSON.stringify({ events, calendarType: type, savedAt: Date.now() }));
    } catch (cacheError) {
      console.warn("Calendar cache save failed:", cacheError);
    }
  }, [cacheKey]);

  const fetchEvents = useCallback(async () => {
    if (!schoolId) {
      setError(t.missingSchool);
      setLoading(false);
      setAuthLoading(false);
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      readCache();
      setOnline(false);
      setLoading(false);
      setAuthLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data: settingsData, error: settingsError } = await supabase
        .from("school_settings")
        .select("calendar_system, calendar_type")
        .eq("school_id", schoolId)
        .maybeSingle();

      if (settingsError) throw settingsError;

      const resolvedCalendar = normalizeCalendarType(
        settingsData?.calendar_system || settingsData?.calendar_type || "ethiopian"
      );
      setCalendarType(resolvedCalendar);

      let query = supabase
        .from("school_calendar")
        .select("id, school_id, school_branch_id, title, event_type, event_date, location, created_at")
        .eq("school_id", schoolId)
        .order("event_date", { ascending: true });

      // Managers only see their assigned branch plus school-wide events/holidays.
      if (isManager && assignedBranchId) {
        query = query.or(`school_branch_id.eq.${assignedBranchId},school_branch_id.is.null`);
      }

      const { data, error: eventsError } = await query;
      if (eventsError) throw eventsError;

      // Exams are first-class records in public.exams, not just calendar notes.
      let examsQuery = supabase
        .from("exams")
        .select("id, school_id, school_branch_id, exam_name, exam_type, exam_date, grade, class_name, subject, room, start_time, end_time, status")
        .eq("school_id", schoolId)
        .not("exam_date", "is", null)
        .order("exam_date", { ascending: true });
      if (isManager && assignedBranchId) {
        examsQuery = examsQuery.or(`school_branch_id.eq.${assignedBranchId},school_branch_id.is.null`);
      }
      const { data: examsData, error: examsError } = await examsQuery;
      if (examsError) throw examsError;

      const calendarRows = (data || []).map((event: any) => ({ ...event, source: "calendar" as const }));
      const examRows: SchoolCalendarEvent[] = (examsData || []).map((exam: any) => {
        const details = [
          exam.grade ? `Grade ${exam.grade}` : "", exam.class_name || "", exam.subject || "",
          exam.start_time ? String(exam.start_time).slice(0, 5) : "", exam.room ? `Room ${exam.room}` : "",
        ].filter(Boolean).join(" · ");
        return {
          id: `exam-${exam.id}`, exam_id: exam.id, school_id: exam.school_id,
          school_branch_id: exam.school_branch_id,
          title: exam.exam_name || exam.exam_type || "Scheduled Examination",
          event_type: "exam" as const, event_date: exam.exam_date,
          location: details || exam.room || null, source: "exam" as const,
        };
      });
      const examKeys = new Set(examRows.map((event) => `${event.title.trim().toLowerCase()}|${event.event_date}`));
      const nonDuplicateCalendarRows = calendarRows.filter((event) =>
        event.event_type !== "exam" || !examKeys.has(`${event.title.trim().toLowerCase()}|${event.event_date}`)
      );
      const rows = [...nonDuplicateCalendarRows, ...examRows].sort((a, b) => a.event_date.localeCompare(b.event_date));
      setEventsList(rows);
      saveCache(rows, resolvedCalendar);
    } catch (err: any) {
      console.error("School calendar load error:", err);
      const cached = readCache();
      if (!cached) setError(err?.message || t.loadError);
    } finally {
      setLoading(false);
      setAuthLoading(false);
    }
  }, [schoolId, isManager, assignedBranchId, readCache, saveCache, t.missingSchool, t.loadError]);

  useEffect(() => {
    readCache();
    fetchEvents();
  }, [readCache, fetchEvents]);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      fetchEvents();
    };
    const handleOffline = () => {
      setOnline(false);
      readCache();
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [fetchEvents, readCache]);

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolId || !formData.title.trim() || !formData.event_date) return;
    setSaving(true);
    setError("");
    try {
      // Calendar page registers school events only. Exams are read-only here
      // and must be created/managed from the dedicated Exams module.
      const { error: insertError } = await supabase.from("school_calendar").insert([{
        school_id: schoolId,
        school_branch_id: assignedBranchId || null,
        title: formData.title.trim(),
        event_type: formData.event_type,
        event_date: formData.event_date,
        location: formData.location.trim() || null,
      }]);
      if (insertError) throw insertError;

      setIsModalOpen(false);
      setFormData({ title: "", event_type: "meeting", event_date: getLocalToday(), location: "Main Hall" });
      await fetchEvents();
    } catch (err: any) {
      console.error("Calendar save error:", err);
      setError(err?.message || t.saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    // Exam records are managed by the Exams module, not deleted from this event view.
    if (id.startsWith("exam-") || id.startsWith("official-")) return;
    if (!window.confirm(t.deleteConfirm)) return;
    setError("");
    try {
      let query = supabase.from("school_calendar").delete().eq("id", id).eq("school_id", schoolId);
      if (isManager && assignedBranchId) query = query.eq("school_branch_id", assignedBranchId);
      const { error: deleteError } = await query;
      if (deleteError) throw deleteError;
      await fetchEvents();
    } catch (err: any) {
      console.error("Calendar delete error:", err);
      setError(err?.message || t.deleteError);
    }
  };

  const filteredEvents = useMemo(() => eventsList.filter((ev) =>
    // Holidays have their own collapsible section; this table is for events
    // and read-only exams imported from the Exams module.
    ev.event_type !== "holiday" && (
      ev.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.event_type?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  ), [eventsList, searchTerm]);

  const officialHolidays = useMemo(() => {
    const year = new Date().getFullYear();
    return [year - 1, year, year + 1].flatMap(getAutomaticNationalHolidays);
  }, []);
  const holidays = useMemo(() => [
    ...eventsList.filter((event) => event.event_type === "holiday"),
    ...officialHolidays,
  ].sort((a, b) => a.event_date.localeCompare(b.event_date)), [eventsList, officialHolidays]);

  const getBadgeStyle = (type: EventType) => {
    switch (type) {
      case "exam": return isDark ? "bg-blue-500/10 text-blue-300 border-blue-500/30" : "bg-blue-50 text-blue-800 border-blue-200";
      case "holiday": return isDark ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30" : "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "meeting": return isDark ? "bg-purple-500/10 text-purple-300 border-purple-500/30" : "bg-purple-50 text-purple-800 border-purple-200";
      default: return isDark ? "bg-amber-500/10 text-amber-300 border-amber-500/30" : "bg-amber-50 text-amber-800 border-amber-200";
    }
  };

  const getTranslatedType = (type: EventType) => {
    switch (type) {
      case "exam": return t.exam;
      case "holiday": return t.holiday;
      case "meeting": return t.meeting;
      default: return t.other;
    }
  };

  const cardClassName = `relative min-w-0 rounded-2xl p-3.5 sm:p-5 lg:p-6 shadow-lg transition-all duration-300 backdrop-blur-md overflow-hidden ${
    isDark
      ? "bg-[#111827]/90 border border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,0.15)]"
      : "bg-white/95 border border-slate-200 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.12)]"
  }`;
  const textMain = isDark ? "text-slate-100" : "text-slate-900";
  const textMuted = isDark ? "text-slate-400" : "text-slate-600";
  const inputClass = isDark
    ? "bg-[#1F2937] border-slate-700 text-slate-100 placeholder:text-slate-500"
    : "bg-white border-slate-300 text-slate-800 placeholder:text-slate-400";

  const skeleton = (count = 3) => (
    <div className="animate-pulse space-y-3" aria-label={t.loading}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className={`rounded-xl border p-4 ${isDark ? "border-slate-700/70 bg-slate-800/50" : "border-slate-200 bg-slate-100"}`}>
          <div className={`h-3 w-1/3 rounded ${isDark ? "bg-slate-700" : "bg-slate-300"}`} />
          <div className={`mt-3 h-3 w-2/3 rounded ${isDark ? "bg-slate-700/80" : "bg-slate-200"}`} />
          <div className={`mt-3 h-8 w-full rounded-lg ${isDark ? "bg-slate-700/50" : "bg-slate-200/80"}`} />
        </div>
      ))}
    </div>
  );

  return (
    <div className={`relative min-h-screen w-full max-w-none min-w-0 px-0 py-0.5 sm:px-0 sm:py-1 transition-colors duration-300 overflow-x-clip font-sans ${isDark ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"}`}>
      {/* Background Ambient Layers with Blue Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {isDark && <>
          <div className="absolute rounded-full filter blur-[24px] animate-pulse" style={{ bottom: "-720px", left: "-150px", width: "750px", height: "750px", background: "radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)", boxShadow: "inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)" }} />
          <div className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40" style={{ background: "radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)", boxShadow: "0 0 100px rgba(59, 130, 246, 0.4)" }} />
        </>}
        {!isDark && <>
          <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
        </>}
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${isDark ? "0.22" : "0.08"}), transparent)` }} />
        <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(${isDark ? "rgba(255, 255, 255, 0.07)" : "rgba(15, 23, 42, 0.035)"} 1.4px, transparent 1.4px)`, backgroundSize: "28px 28px" }} />
        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="calendarWaveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" /><stop offset="35%" stopColor="#60A5FA" stopOpacity="1" /><stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" /><stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" /></linearGradient>
            <filter id="calendarGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={isDark ? "6" : "2"} result="blur" /><feComposite in="SourceGraphic" in2="blur" operator="over" /></filter>
          </defs>
          <g filter="url(#calendarGlow)" style={{ stroke: "url(#calendarWaveRibbonGrad)", strokeWidth: isDark ? "2px" : "1.2px", fill: "none", opacity: isDark ? 0.95 : 0.65 }}>
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" /><path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7" /><path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4" />
          </g>
        </svg>
      </div>

      <div className={`relative z-10 mx-auto my-0.5 w-[98%] max-w-[98%] min-w-0 p-3 sm:p-4 lg:p-5 space-y-4 sm:space-y-5 rounded-3xl border shadow-sm overflow-hidden ${isDark ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"}`}>
        {authLoading && loading ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 animate-pulse rounded-xl ${isDark ? "bg-slate-700" : "bg-slate-200"}`} />
              <div className="flex-1 space-y-2">
                <div className={`h-5 w-1/3 animate-pulse rounded ${isDark ? "bg-slate-700" : "bg-slate-200"}`} />
                <div className={`h-3 w-1/2 animate-pulse rounded ${isDark ? "bg-slate-800" : "bg-slate-200"}`} />
              </div>
            </div>
            {skeleton(4)}
          </div>
        ) : (
          <>
            <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-700/20 pb-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className={`h-11 w-11 sm:h-12 sm:w-12 flex shrink-0 items-center justify-center rounded-2xl ${
                  isDark
                    ? "bg-blue-500/15 text-blue-300 border border-blue-400/20"
                    : "bg-blue-100 text-blue-700 border border-blue-200"
                }`}>
                  <CalendarIcon size={22} />
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-3xl font-black tracking-tight">
                    {t.title}
                  </h1>
                  <p className={`text-xs sm:text-sm mt-0.5 line-clamp-2 ${textMuted}`}>
                    {t.subtitle}
                  </p>
                  <div className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] sm:text-[11px] font-bold ${isDark ? "border-blue-500/25 bg-blue-500/10 text-blue-300" : "border-blue-200 bg-blue-50 text-blue-800"}`}>
                    <CalendarDays size={13} />
                    {t.calendarSystem}: {calendarType === "ethiopian" ? t.ethiopian : t.gregorian}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 shrink-0">
                <button type="button" onClick={fetchEvents} disabled={loading}
                  className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border font-bold text-xs sm:text-sm transition disabled:opacity-50 ${isDark ? "border-slate-600/60 bg-slate-800/70 text-slate-200 hover:bg-slate-700" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}>
                  <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> {t.refresh}
                </button>
                <button type="button" onClick={() => setIsModalOpen(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/25 transition">
                  <PlusCircle size={18} /> {t.addEvent}
                </button>
              </div>
            </div>

            {!online && (
              <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${isDark ? "border-amber-500/25 bg-amber-500/10 text-amber-300" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                <WifiOff size={15} />{t.offline}
              </div>
            )}
            {error && (
              <div className={`rounded-xl border px-4 py-3 text-xs font-semibold ${isDark ? "border-rose-500/30 bg-rose-500/10 text-rose-300" : "border-rose-200 bg-rose-50 text-rose-800"}`}>
                {error}
              </div>
            )}

            <div className={`${cardClassName} flex items-center gap-3`}>
              <Search size={18} className={`${textMuted} shrink-0`} />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full min-w-0 bg-transparent text-xs sm:text-sm font-semibold outline-none ${isDark ? "text-slate-200 placeholder:text-slate-500" : "text-slate-800 placeholder:text-slate-400"}`}
              />
            </div>

            {/* Collapsible holiday reference: school holidays plus automatic national holidays. */}
            <section className={cardClassName}>
              <button
                type="button"
                onClick={() => setHolidaysExpanded((expanded) => !expanded)}
                aria-expanded={holidaysExpanded}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Tag size={17} className="shrink-0 text-emerald-500" />
                  <span className={`text-sm sm:text-base font-extrabold ${textMain}`}>{t.holidays}</span>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${isDark ? "bg-emerald-500/10 text-emerald-300" : "bg-emerald-50 text-emerald-800"}`}>{holidays.length}</span>
                </span>
                <span className={`flex shrink-0 items-center gap-2 text-xs font-bold ${textMuted}`}>
                  {holidaysExpanded ? "Hide" : "Show"}
                  {holidaysExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </span>
              </button>
              {holidaysExpanded && (
                <div className="mt-4">
                  <p className={`mb-3 text-[10px] ${textMuted}`}>{t.officialHolidayHint}</p>
                  {loading ? skeleton(2) : holidays.length ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {holidays.map((holiday) => (
                        <div key={holiday.id} className={`min-w-0 rounded-xl border p-3 ${isDark ? "border-emerald-500/20 bg-emerald-500/[0.06]" : "border-emerald-200 bg-emerald-50/70"}`}>
                          <div className="flex items-start justify-between gap-2">
                            <p className={`min-w-0 truncate text-sm font-bold ${textMain}`}>{holiday.title}</p>
                            <span className="shrink-0 text-[11px] font-bold text-emerald-600">{formatCalendarDate(holiday.event_date, calendarType)}</span>
                          </div>
                          {holiday.id.startsWith("official-") ? (
                            <p className={`mt-1 text-[10px] font-bold ${isDark ? "text-amber-300" : "text-amber-700"}`}>{t.officialHoliday}</p>
                          ) : (
                            holiday.location && (
                              <p className={`mt-1 flex items-center gap-1 text-[11px] ${textMuted}`}>
                                <MapPin size={12} />{holiday.location}
                              </p>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`py-4 text-center text-xs font-medium ${textMuted}`}>{t.noHolidays}</p>
                  )}
                </div>
              )}
            </section>

            <section className={`${cardClassName} !p-3 sm:!p-5 lg:!p-6`}>
              {/* Mobile: responsive event cards (no horizontal table scrolling). */}
              <div className="grid grid-cols-1 gap-2 md:hidden">
                {loading ? skeleton(3) : filteredEvents.length ? filteredEvents.map((ev) => (
                  <article key={ev.id} className={`min-w-0 rounded-xl border p-3 ${isDark ? "border-slate-700/80 bg-slate-900/55" : "border-slate-200 bg-slate-50"}`}>
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <CalendarIcon size={16} className="mt-0.5 shrink-0 text-sky-500" />
                        <h3 className={`min-w-0 break-words text-sm font-extrabold ${textMain}`}>{ev.title}</h3>
                      </div>
                      {ev.source === "exam" || ev.id.startsWith("exam-") ? (
                        <span className={`shrink-0 text-[9px] font-semibold ${textMuted}`}>Exams</span>
                      ) : ev.id.startsWith("official-") ? (
                        <span className={`shrink-0 text-[9px] font-semibold ${textMuted}`}>Official</span>
                      ) : (
                        <button type="button" onClick={() => handleDelete(ev.id)} className={`shrink-0 rounded-lg p-2 ${isDark ? "bg-rose-500/10 text-rose-300" : "bg-rose-50 text-rose-700"}`} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className={`inline-flex rounded-full border px-2 py-1 text-[10px] font-bold ${getBadgeStyle(ev.event_type)}`}>{getTranslatedType(ev.event_type)}</span>
                      <span className={`text-[11px] font-semibold ${textMuted}`}>{formatCalendarDate(ev.event_date, calendarType)}</span>
                    </div>
                    {ev.location && (
                      <p className={`mt-2 flex min-w-0 items-start gap-1.5 break-words text-[11px] ${textMuted}`}>
                        <MapPin size={12} className="mt-0.5 shrink-0" />{ev.location}
                      </p>
                    )}
                  </article>
                )) : (
                  <p className={`py-10 text-center text-xs font-semibold ${textMuted}`}>{t.noEvents}</p>
                )}
              </div>

              {/* Tablet / desktop: full-width data table. */}
              <div className="hidden w-full overflow-x-auto md:block">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs lg:text-sm">
                  <thead>
                    <tr className={`border-b text-[10px] lg:text-[11px] uppercase tracking-wider ${isDark ? "border-slate-700 text-slate-400" : "border-slate-200 text-slate-600"}`}>
                      <th className="px-3 py-3 lg:px-4">{t.eventName}</th>
                      <th className="px-3 py-3 lg:px-4">{t.eventType}</th>
                      <th className="px-3 py-3 lg:px-4">{t.eventDate}</th>
                      <th className="px-3 py-3 lg:px-4">{t.location}</th>
                      <th className="px-3 py-3 text-right lg:px-4">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className={isDark ? "divide-y divide-slate-800/70" : "divide-y divide-slate-200"}>
                    {loading ? (
                      <tr><td colSpan={5} className="p-3">{skeleton(4)}</td></tr>
                    ) : filteredEvents.length ? filteredEvents.map((ev) => (
                      <tr key={ev.id} className={isDark ? "transition hover:bg-sky-500/[0.04]" : "transition hover:bg-slate-50"}>
                        <td className={`max-w-[340px] break-words px-3 py-3 font-bold lg:px-4 ${textMain}`}>
                          <span className="flex items-center gap-2"><CalendarIcon size={15} className="shrink-0 text-sky-500" />{ev.title}</span>
                        </td>
                        <td className="px-3 py-3 lg:px-4">
                          <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${getBadgeStyle(ev.event_type)}`}>{getTranslatedType(ev.event_type)}</span>
                        </td>
                        <td className={`whitespace-nowrap px-3 py-3 font-semibold lg:px-4 ${textMuted}`}>
                          {formatCalendarDate(ev.event_date, calendarType)}
                        </td>
                        <td className={`max-w-[260px] break-words px-3 py-3 lg:px-4 ${textMuted}`}>
                          {ev.location || "—"}
                        </td>
                        <td className="px-3 py-3 text-right lg:px-4">
                          {ev.source === "exam" || ev.id.startsWith("exam-") ? (
                            <span className={`text-[10px] font-semibold ${textMuted}`}>Exams module</span>
                          ) : ev.id.startsWith("official-") ? (
                            <span className={`text-[10px] font-semibold ${textMuted}`}>Official</span>
                          ) : (
                            <button type="button" onClick={() => handleDelete(ev.id)} className={`rounded-lg p-2 transition ${isDark ? "bg-rose-500/10 text-rose-300 hover:bg-rose-500/20" : "bg-rose-50 text-rose-700 hover:bg-rose-100"}`} title="Delete">
                              <Trash2 size={15} />
                            </button>
                          )}
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={5} className={`py-12 text-center font-semibold ${textMuted}`}>{t.noEvents}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-5">
          <div className={`my-auto w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl ${isDark ? "border-sky-500/25 bg-[#111827] text-slate-100 shadow-sky-950/30" : "border-slate-200 bg-white text-slate-900"}`}>
            <div className={`flex items-center justify-between border-b px-4 py-4 sm:px-6 ${isDark ? "border-slate-800" : "border-slate-200"}`}>
              <h3 className="text-base font-extrabold sm:text-lg">{t.modalTitle}</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className={`rounded-lg p-1.5 ${textMuted} hover:bg-slate-500/10`}>
                <X size={19} />
              </button>
            </div>
            <form onSubmit={handleSaveEvent} className="space-y-4 p-4 sm:p-6">
              <div>
                <label className={`mb-1.5 block text-xs font-bold ${textMuted}`}>{t.eventName}</label>
                <input required maxLength={160} value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className={`w-full rounded-xl border px-3 py-2.5 text-sm font-semibold outline-none focus:border-sky-500 ${inputClass}`} placeholder="Ex: Parent Meeting / Sports Day" />
              </div>
              <div className="w-full">
                <label className={`mb-1.5 block text-xs font-bold ${textMuted}`}>{t.eventDate}</label>
                <CalendarDatePicker
                  required
                  value={formData.event_date}
                  calendarType={calendarType}
                  inputClass={`w-full rounded-xl border px-3 py-2.5 text-sm font-semibold outline-none focus:border-sky-500 ${inputClass}`}
                  dark={isDark}
                  placeholder={calendarType === "ethiopian" ? "Select Ethiopian date" : "Select Gregorian date"}
                  ariaLabel={t.eventDate}
                  onChange={(date) => setFormData({ ...formData, event_date: date })}
                />
                <p className={`mt-1.5 text-[10px] leading-relaxed ${textMuted}`}>{t.eventDateHint}</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={`mb-1.5 block text-xs font-bold ${textMuted}`}>{t.eventType}</label>
                  <select value={formData.event_type} onChange={(e) => setFormData({ ...formData, event_type: e.target.value as EventType })} className={`w-full rounded-xl border px-3 py-2.5 text-sm font-semibold outline-none focus:border-sky-500 ${inputClass}`}>
                    <option value="meeting">{t.meeting}</option>
                    <option value="other">{t.other}</option>
                  </select>
                </div>
                <div>
                  <label className={`mb-1.5 block text-xs font-bold ${textMuted}`}>{t.location}</label>
                  <input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className={`w-full rounded-xl border px-3 py-2.5 text-sm font-semibold outline-none focus:border-sky-500 ${inputClass}`} placeholder="Ex: Main Hall / Room 4B" />
                </div>
              </div>
              <div className={`flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end ${isDark ? "border-slate-800" : "border-slate-200"}`}>
                <button type="button" onClick={() => setIsModalOpen(false)} className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${isDark ? "bg-slate-800 text-slate-200 hover:bg-slate-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>{t.cancel}</button>
                <button type="submit" disabled={saving || !formData.event_date} className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-60">
                  {saving && <Loader2 size={15} className="animate-spin" />}{saving ? t.saving : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}