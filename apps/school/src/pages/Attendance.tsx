import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from "../lib/supabase";
import {
  CalendarCheck, Search, Loader2, CheckCircle2,
  Save, UserCheck, UserX, Building2, Edit3, Eye, BarChart3, Clock, ShieldAlert, Calendar,
  AlertTriangle, TrendingUp, Table2, List, MessageSquare, X, ExternalLink, Settings, QrCode, Check, ChevronDown, ChevronUp
} from 'lucide-react';
import { useApp } from '../contexts/appContext';
import { createPortal } from 'react-dom';

const translations = {
  so: {
    title: "Maamulka Imaanshaha",
    subtitle: "La soco oo diiwaangeli xaadirka iyo maqnaanshaha ardayda maalin kasta",
    searchPlaceholder: "Ku raadi magaca ardayga ama nambarka...",
    selectClass: "Dooro Fasalka",
    allClasses: "Dhammaan Fasallada (All Classes)",
    selectBranch: "Dooro Laanta",
    allBranches: "Dhammaan Laamaha (All Branches)",
    selectDate: "Dooro Taariikhda",
    studentName: "Magaca Ardayga",
    rollNo: "Nambarka",
    classNameHeader: "Fasalka",
    status: "Xaaladda",
    present: "Xaadir",
    absent: "Maqan",
    late: "Daahay",
    saveAttendance: "Keydso Xaadirka",
    totalStudents: "Wadarta Ardayda",
    presentToday: "Xaadirka Maanta",
    absentToday: "Maqanayaasha",
    successSave: "Xogta imaanshaha si guul leh ayaa loo keydiyey!",
    loadingStudents: "Ardayda fasalka ayaa la soo dejinayaa...",
    markAllPresent: "Dhammaan Xaadiro",
    markAllAbsent: "Dhammaan Maqan",
    edit: "Wax ka beddel",
    takeAttendanceTab: "Qaado Xaadirka",
    viewReportsTab: "Warbixinada & Sahanka",
    weeklyFilter: "Usbuucii la soo dhaafay",
    monthlyFilter: "Bishan",
    reasonPlaceholder: "Geli faahfaahinta ama sababta (Remarks)...",
    holidayWarning: "Taariikhdan waa Fasax Dugsiyeed",
    attendancePercent: "Boqolleyda (%)",
    consecutiveAbsent: "maqnaansho isdaba-joog ah",
    overwriteTitle: "Xog horey ayaa loo keydiyay",
    overwriteBody: "Taariikhdan iyo fasalkan xog xaadir ah ayaa horey loo keydiyay. Ma hubtaa inaad overwrite-gareynayso xogtii hore?",
    overwriteConfirm: "Haa, dib u keydi",
    overwriteCancel: "Maya, jooji",
    notifyParentsLabel: "U dir ogeysiin waalidka ardayda maqan",
    listView: "Liis (List)",
    studentMatrixView: "Miiska Ardayda (All Classes)",
    classSummaryView: "Isbarbardhigga Fasallada",
    setupWhatsapp: "Setup WhatsApp",
    parentLanguageLabel: "Luuqadda waalidka:",
    calendarIntegration: "Ku-xirnaanta Jadwalka Dugsiga",
    calendarMode: "Nooca Jadwalka",
    academicYearLabel: "Sanad-dugsiyeedka",
    ethiopianMonthLabel: "Bisha Itoobiya",
    daySelectorLabel: "Dooro Maalinta",
    gregorianDateLabel: "Taariikhda Miilaadiga",
    noStudentsFound: "Arday lama helin.",
    reportsTitle: "Warbixinnada Xaadirka & Jadwalka",
    noStudentRecords: "Ma jiraan diiwaanno arday oo muddadan ah.",
    noClassesFound: "Fasallo lama helin.",
    date: "Taariikh",
    student: "Magaca Ardayga",
    class: "Fasal",
    remarks: "Faallooyin",
    noReportRecords: "Ma jiraan warbixinno muddadan ah.",
    individualHistory: "Taariikhda Xaadirka Ardayga",
    noHistory: "Ma jiraan diiwaanno hore oo ardaygan ah.",
    waModalTitle: "WhatsApp Linked Device — Kalfadhiga Dugsiga",
    waModalSubtitle: "Ku xir WhatsApp-ka dugsiga gudaha modal-ka adigoon bogga ka bixin",
    waConnectedBanner: "Linked Device waa ku xiran yahay — Fariimuhu si toos ah ayay u baxayaan marka Save la riixo",
    waWaitingBanner: "Sugaya ku xirnaansho (Scan QR ama geli Pairing Code)",
    waUnlinkDevice: "Ka fur Qalabka",
    waTabQr: "1. Scan QR Code (Linked Device)",
    waTabPhone: "2. Ku xir Nambar Telefoon",
    waHowToScanTitle: "Sida loo Scan-gareeyo:",
    waScanStep1: "Ka fur WhatsApp taleefanka dugsiga.",
    waScanStep2: "Taabo Menu (⋮) ama Settings → Linked Devices.",
    waScanStep3: "Taabo Link a Device oo ku toosi kamaradda QR Code-ka dhinaca midig.",
    waLoadingQr: "QR Code-ka ayaa la soo dejinayaa...",
    waWaitingQr: "Sugaya QR Code...",
    waPhoneLabel: "Geli Lambarka WhatsApp-ka Dugsiga (Country Code + Number)",
    waGetCode: "Hel Code",
    waWaitShort: "Sug...",
    waPairingInstructionsPrefix: "Taleefanka ka fur",
    waPairingInstructionsPath: "Linked Devices → Link a Device → Link with phone number instead",
    waPairingInstructionsSuffix: "oo geli code-kan:",
    waDone: "Dhammaad",
  },
  en: {
    title: "Attendance Management",
    subtitle: "Track and record daily student attendance and punctuality",
    searchPlaceholder: "Search by student name or roll number...",
    selectClass: "Select Class",
    allClasses: "All Classes",
    selectBranch: "Select Branch",
    allBranches: "All Branches",
    selectDate: "Select Date",
    studentName: "Student Name",
    rollNo: "Roll No",
    classNameHeader: "Class",
    status: "Status",
    present: "Present",
    absent: "Absent",
    late: "Late",
    saveAttendance: "Save Attendance",
    totalStudents: "Total Students",
    presentToday: "Present Today",
    absentToday: "Absent Today",
    successSave: "Attendance saved successfully!",
    loadingStudents: "Loading class students...",
    markAllPresent: "Mark All Present",
    markAllAbsent: "Mark All Absent",
    edit: "Edit",
    takeAttendanceTab: "Take Attendance",
    viewReportsTab: "Reports & View",
    weeklyFilter: "Past Week",
    monthlyFilter: "This Month",
    reasonPlaceholder: "Enter remarks...",
    holidayWarning: "This date is marked as a School Holiday",
    attendancePercent: "Attendance %",
    consecutiveAbsent: "consecutive absences",
    overwriteTitle: "Existing Records Found",
    overwriteBody: "Attendance for this date and class has already been saved. Are you sure you want to overwrite it?",
    overwriteConfirm: "Yes, overwrite",
    overwriteCancel: "Cancel",
    notifyParentsLabel: "Notify parents of absent students",
    listView: "List Log",
    studentMatrixView: "All Students Grid",
    classSummaryView: "All Classes Summary",
    setupWhatsapp: "Setup WhatsApp",
    parentLanguageLabel: "Parent message language:",
    calendarIntegration: "School Calendar Integration",
    calendarMode: "Calendar Mode",
    academicYearLabel: "Academic Year",
    ethiopianMonthLabel: "Ethiopian Month",
    daySelectorLabel: "Select Day",
    gregorianDateLabel: "Gregorian Date",
    noStudentsFound: "No students found.",
    reportsTitle: "Attendance Reports & Table View",
    noStudentRecords: "No student records for this range.",
    noClassesFound: "No classes found.",
    date: "Date",
    student: "Student Name",
    class: "Class",
    remarks: "Remarks",
    noReportRecords: "No report records found for this timeframe.",
    individualHistory: "Individual Attendance History",
    noHistory: "No historical records available for this student.",
    waModalTitle: "WhatsApp Linked Device — School Session",
    waModalSubtitle: "Link the school WhatsApp inside this modal without leaving the page",
    waConnectedBanner: "Linked Device is connected — Messages send automatically when Save is clicked",
    waWaitingBanner: "Waiting for connection (Scan QR or enter Pairing Code)",
    waUnlinkDevice: "Unlink Device",
    waTabQr: "1. Scan QR Code (Linked Device)",
    waTabPhone: "2. Link with Phone Number",
    waHowToScanTitle: "How to Scan:",
    waScanStep1: "Open WhatsApp on the school phone.",
    waScanStep2: "Tap Menu (⋮) or Settings → Linked Devices.",
    waScanStep3: "Tap Link a Device and point the camera at the QR Code on the right.",
    waLoadingQr: "Loading QR Code...",
    waWaitingQr: "Waiting for QR Code...",
    waPhoneLabel: "Enter School WhatsApp Number (Country Code + Number)",
    waGetCode: "Get Code",
    waWaitShort: "Wait...",
    waPairingInstructionsPrefix: "On your phone, open",
    waPairingInstructionsPath: "Linked Devices → Link a Device → Link with phone number instead",
    waPairingInstructionsSuffix: "and enter this code:",
    waDone: "Done",
  },
  am: {
    title: "የተገኙበት አስተዳደር",
    subtitle: "የተማሪዎችን ዕለታዊ መገኘት እና ሰዓት አክባሪነት ይከታተሉ እና ይመዝግቡ",
    searchPlaceholder: "በተማሪ ስም ወይም ቁጥር ይፈልጉ...",
    selectClass: "ክፍል ይምረጡ",
    allClasses: "ሁሉም ክፍሎች",
    selectBranch: "ቅርንጫፍ ይምረጡ",
    allBranches: "ሁሉም ቅርንጫፎች",
    selectDate: "ቀን ይምረጡ",
    studentName: "የተማሪ ስም",
    rollNo: "ቁጥር",
    classNameHeader: "ክፍል",
    status: "ሁኔታ",
    present: "ተገኝቷል",
    absent: "ቀረ",
    late: "ዘግይቷል",
    saveAttendance: "መገኘቱን አስቀምጥ",
    totalStudents: "ጠቅላላ ተማሪዎች",
    presentToday: "ዛሬ የተገኙ",
    absentToday: "ያልተገኙ",
    successSave: "የመገኘት መረጃው በተሳካ ሁኔታ ተቀምጧል!",
    loadingStudents: "የክፍል ተማሪዎች በመጫን ላይ...",
    markAllPresent: "ሁሉንም ተገኝቷል አድርግ",
    markAllAbsent: "ሁሉንም ቀረ አድርግ",
    edit: "አስተካክል",
    takeAttendanceTab: "መገኘት መውሰድ",
    viewReportsTab: "ሪፖርቶች እና እይታ",
    weeklyFilter: "ያለፈው ሳምንት",
    monthlyFilter: "ይህ ወር",
    reasonPlaceholder: "ማስታወሻ ያስገቡ...",
    holidayWarning: "ይህ ቀን የትምህርት ቤት እረፍት ነው",
    attendancePercent: "መገኘት %",
    consecutiveAbsent: "ተከታታይ መቅረት",
    overwriteTitle: "ያለ መዝገብ ተገኝቷል",
    overwriteBody: "ለዚህ ቀን እና ክፍል የመገኘት መረጃ ቀደም ብሎ ተቀምጧል። እርግጠኛ ነዎት መፃፍ ይፈልጋሉ?",
    overwriteConfirm: "አዎ፣ ድጋሚ አስቀምጥ",
    overwriteCancel: "ይቅር",
    notifyParentsLabel: "ለቀሩ ተማሪዎች ወላጆች ማሳወቂያ ላክ",
    listView: "ዝርዝር",
    studentMatrixView: "የሁሉም ተማሪዎች ሠንጠረዥ",
    classSummaryView: "የሁሉም ክፍሎች ማጠቃለያ",
    setupWhatsapp: "ዋትስአፕ አገናኝ",
    parentLanguageLabel: "የወላጅ መልዕክት ቋንቋ:",
    calendarIntegration: "የትምህርት ቤት የቀን መቁጠሪያ ግንኙነት",
    calendarMode: "የቀን መቁጠሪያ አይነት",
    academicYearLabel: "የትምህርት ዓመት",
    ethiopianMonthLabel: "የኢትዮጵያ ወር",
    daySelectorLabel: "ቀን ይምረጡ",
    gregorianDateLabel: "የጎርጎርዮሳዊ ቀን",
    noStudentsFound: "ተማሪዎች አልተገኙም።",
    reportsTitle: "የመገኘት ሪፖርቶች እና ሰንጠረዥ",
    noStudentRecords: "ለዚህ ጊዜ የተማሪ መዝገቦች የሉም።",
    noClassesFound: "ክፍሎች አልተገኙም።",
    date: "ቀን",
    student: "የተማሪ ስም",
    class: "ክፍል",
    remarks: "አስተያየቶች",
    noReportRecords: "ለዚህ ጊዜ የሪፖርት መዝገቦች የሉም።",
    individualHistory: "የግል የመገኘት ታሪክ",
    noHistory: "ለዚህ ተማሪ የቀድሞ መዝገቦች የሉም።",
    waModalTitle: "ዋትስአፕ የተገናኘ መሣሪያ — የትምህርት ቤት ክፍለ ጊዜ",
    waModalSubtitle: "ገጹን ሳይለቁ በዚህ ሞዳል ውስጥ የትምህርት ቤቱን ዋትስአፕ ያገናኙ",
    waConnectedBanner: "የተገናኘ መሣሪያ ተገናኝቷል — Save ሲጫኑ መልዕክቶች በራስ-ሰር ይላካሉ",
    waWaitingBanner: "ግንኙነት በመጠባበቅ ላይ (QR ይቃኙ ወይም Pairing Code ያስገቡ)",
    waUnlinkDevice: "መሣሪያ ያላቅቁ",
    waTabQr: "1. QR Code ይቃኙ (Linked Device)",
    waTabPhone: "2. በስልክ ቁጥር ያገናኙ",
    waHowToScanTitle: "እንዴት መቃኘት እንደሚቻል:",
    waScanStep1: "በትምህርት ቤቱ ስልክ ላይ WhatsApp ይክፈቱ።",
    waScanStep2: "Menu (⋮) ወይም Settings → Linked Devices ይንኩ።",
    waScanStep3: "Link a Device ይንኩ እና በቀኝ በኩል ያለውን QR Code ያስተካክሉ።",
    waLoadingQr: "QR Code በመጫን ላይ...",
    waWaitingQr: "QR Code በመጠባበቅ ላይ...",
    waPhoneLabel: "የትምህርት ቤቱን የWhatsApp ቁጥር ያስገቡ (Country Code + Number)",
    waGetCode: "ኮድ ያግኙ",
    waWaitShort: "ይጠብቁ...",
    waPairingInstructionsPrefix: "በስልክዎ ላይ",
    waPairingInstructionsPath: "Linked Devices → Link a Device → Link with phone number instead",
    waPairingInstructionsSuffix: "ይክፈቱ እና ይህንን ኮድ ያስገቡ:",
    waDone: "ተጠናቋል",
  }
};

const ethiopianMonths = [
  { name: "Meskerem", days: 30 },
  { name: "Tikimt", days: 30 },
  { name: "Hidar", days: 30 },
  { name: "Tahsas", days: 30 },
  { name: "Ter", days: 30 },
  { name: "Yekatit", days: 30 },
  { name: "Megabit", days: 30 },
  { name: "Miazia", days: 30 },
  { name: "Ginbot", days: 30 },
  { name: "Sene", days: 30 },
  { name: "Hamle", days: 30 },
  { name: "Nehasie", days: 30 },
  { name: "Pagume", days: 5 }
];

interface WhatsappDispatchItem {
  studentId: string;
  studentName: string;
  className: string;
  parentName: string;
  phone: string;
  message: string;
  status: 'queued' | 'dispatched' | 'failed' | 'no_phone';
  error?: string;
  url: string;
}

const WA_BRIDGE_URL = import.meta.env.VITE_WHATSAPP_BRIDGE_URL || "http://localhost:4000";

export function Attendance() {
  const { darkMode, language, currentUser } = useApp();
  const t = translations[language] || translations["so"];

  const [activeTab, setActiveTab] = useState<'take' | 'view'>('take');
  const [loading, setLoading] = useState(false);
  const [schoolName, setSchoolName] = useState<string>("");

  const [schoolSettings, setSchoolSettings] = useState<any>(null);
  const [calendarType, setCalendarType] = useState<'GR' | 'ETH'>('GR');
  const [academicYear, setAcademicYear] = useState('2026');
  const [ethMonth, setEthMonth] = useState('Meskerem');
  const [ethDay, setEthDay] = useState(1);

  const [branchesList, setBranchesList] = useState<any[]>([]);
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [classesList, setClassesList] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [allRosterStudents, setAllRosterStudents] = useState<any[]>([]);

  const [attendanceMap, setAttendanceMap] = useState<{ [key: string]: string }>({});
  const [remarksMap, setRemarksMap] = useState<{ [key: string]: string }>({});
  const [editingMap, setEditingMap] = useState<{ [key: string]: boolean }>({});

  const [reportTimeframe, setReportTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [reportLayout, setReportLayout] = useState<'student_matrix' | 'class_summary' | 'list'>('student_matrix');
  const [expandedMonthlyRows, setExpandedMonthlyRows] = useState<Record<string, boolean>>({});
  const [historyRecords, setHistoryRecords] = useState<any[]>([]);

  const [selectedStudentProfile, setSelectedStudentProfile] = useState<any | null>(null);
  const [studentAttendanceHistory, setStudentAttendanceHistory] = useState<any[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [holidayInfo, setHolidayInfo] = useState<{ title: string } | null>(null);
  const [consecutiveAbsences, setConsecutiveAbsences] = useState<{ [studentId: string]: number }>({});
  const [monthlyPercent, setMonthlyPercent] = useState<{ [studentId: string]: number }>({});
  const [hasExistingRecords, setHasExistingRecords] = useState(false);
  const [showOverwriteConfirm, setShowOverwriteConfirm] = useState(false);
  const [notifyParents, setNotifyParents] = useState(true);
  const [parentMessageLanguage, setParentMessageLanguage] = useState<'so' | 'en' | 'am'>(() => (language === 'en' || language === 'am' ? language : 'so'));

  useEffect(() => {
    setParentMessageLanguage(language === 'en' || language === 'am' ? language : 'so');
  }, [language]);

  // WhatsApp Web Setup Modal & Right-side Dispatch Drawer state
  const [showWhatsappSetupModal, setShowWhatsappSetupModal] = useState(false);
  const [waSetupMode, setWaSetupMode] = useState<'qr' | 'phone'>('qr');
  const [waQrDataUrl, setWaQrDataUrl] = useState<string>('');
  const [waPairingCode, setWaPairingCode] = useState<string>('');
  const [waLoadingSession, setWaLoadingSession] = useState<boolean>(false);
  const [waStatusError, setWaStatusError] = useState<string>('');

  const [whatsappConnected, setWhatsappConnected] = useState<boolean>(() => {
    try {
      return localStorage.getItem('maamulx_wa_connected') === 'true';
    } catch {
      return false;
    }
  });
  const [schoolWhatsappNumber, setSchoolWhatsappNumber] = useState<string>(() => {
    try {
      return localStorage.getItem('maamulx_wa_phone') || '';
    } catch {
      return '';
    }
  });
  const [showWhatsappDrawer, setShowWhatsappDrawer] = useState(false);
  const [whatsappItems, setWhatsappItems] = useState<WhatsappDispatchItem[]>([]);

  const isTeacher = currentUser?.role === 'teacher';

  // Database dates remain Gregorian ISO; only user-facing labels follow the school's calendar.
  const formatAttendanceDate = (isoDate: string, options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }) => {
    if (!isoDate) return '—';
    const date = new Date(`${isoDate}T12:00:00`);
    if (Number.isNaN(date.getTime())) return isoDate;
    return new Intl.DateTimeFormat(language === 'am' ? 'am-ET-u-ca-ethiopic' : language === 'so' ? 'en-ET-u-ca-ethiopic' : 'en-GB-u-ca-ethiopic', {
      ...options,
      calendar: calendarType === 'ETH' ? 'ethiopic' : 'gregory',
    }).format(date);
  };

  const getEthiopianDateParts = (isoDate: string) => {
    const date = new Date(`${isoDate}T12:00:00`);
    const parts = new Intl.DateTimeFormat('en-u-ca-ethiopic', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date);
    const get = (type: string) => Number(parts.find((part) => part.type === type)?.value || 1);
    return { year: get('year'), month: get('month'), day: get('day') };
  };

  const ethiopianYear = getEthiopianDateParts(selectedDate).year;
  const ethiopianMonthNumber = ethiopianMonths.findIndex((month) => month.name === ethMonth) + 1;
  const updateEthiopianSelectedDate = (monthName: string, day: number) => {
    const monthNumber = ethiopianMonths.findIndex((month) => month.name === monthName) + 1;
    const year = ethiopianYear;
    const jdn = 1724221 + 365 * (year - 1) + Math.floor((year - 1) / 4) + 30 * (monthNumber - 1) + (day - 1);
    const gregorian = new Date(Date.UTC(1970, 0, 1) + (jdn - 2440588) * 86400000);
    setEthMonth(monthName);
    setEthDay(day);
    setSelectedDate(gregorian.toISOString().slice(0, 10));
  };

  useEffect(() => {
    fetchSchoolSettingsAndInit();
  }, []);

  useEffect(() => {
    if (activeTab === 'take') {
      fetchStudentsAndAttendance();
      checkHoliday();
    } else {
      fetchAllRosterForReports();
      fetchReportHistory();
    }
  }, [selectedBranch, selectedClass, selectedDate, activeTab, reportTimeframe]);

  useEffect(() => {
    if (!showWhatsappSetupModal) return;

    let active = true;
    const pollSession = async () => {
      try {
        setWaLoadingSession(true);
        setWaStatusError('');
        const schoolKey = currentUser?.school_id || 'default_school';
        const res = await fetch(`${WA_BRIDGE_URL}/api/whatsapp/status?schoolId=${schoolKey}`);
        const data = await res.json();
        if (!active) return;

        if (data.connected) {
          setWhatsappConnected(true);
          setWaQrDataUrl('');
          setWaPairingCode('');
          try {
            localStorage.setItem('maamulx_wa_connected', 'true');
          } catch {
            // ignore storage errors
          }
        } else {
          setWhatsappConnected(false);
          if (data.qr) setWaQrDataUrl(data.qr);
        }
      } catch {
        if (active) {
          setWaStatusError("WhatsApp Bridge server-ka lama helin. Hubi in service-ku shidan yahay.");
        }
      } finally {
        if (active) setWaLoadingSession(false);
      }
    };

    pollSession();
    const interval = setInterval(pollSession, 4000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [showWhatsappSetupModal, currentUser?.school_id]);

 const fetchSchoolSettingsAndInit = async () => {
    try {
      const { data: settingsData } = await supabase.from('school_settings').select('*').limit(1).maybeSingle();
      if (settingsData) {
        setSchoolSettings(settingsData);
        if (settingsData.calendar_type) setCalendarType(settingsData.calendar_type);
        if (settingsData.academic_year) setAcademicYear(settingsData.academic_year);
      }

      // Ka soo akhri magaca rasmiga ah table-ka public.schools
      let schoolRow: any = null;
      if (currentUser?.school_id) {
        const { data } = await supabase
          .from('schools')
          .select('id, school_name, academic_year')
          .eq('id', currentUser.school_id)
          .maybeSingle();
        schoolRow = data;
      } else if (currentUser?.business_id) {
        const { data } = await supabase
          .from('schools')
          .select('id, school_name, academic_year')
          .eq('business_id', currentUser.business_id)
          .limit(1)
          .maybeSingle();
        schoolRow = data;
      } else {
        const { data } = await supabase
          .from('schools')
          .select('id, school_name, academic_year')
          .limit(1)
          .maybeSingle();
        schoolRow = data;
      }

      if (schoolRow?.school_name) {
        setSchoolName(String(schoolRow.school_name).trim());
      }
      if (schoolRow?.academic_year && !settingsData?.academic_year) {
        setAcademicYear(schoolRow.academic_year);
      }

      const [branchRes, classRes] = await Promise.all([
        supabase.from('school_branches').select('*').order('branch_name', { ascending: true }),
        supabase.from('classes').select('*').order('class_name', { ascending: true })
      ]);

      if (branchRes.data) setBranchesList(branchRes.data);
      if (classRes.data) {
        setClassesList(classRes.data);
        if (isTeacher && currentUser?.id) {
          const teacherClass = classRes.data.find((c: any) => c.teacher_id === currentUser.id || c.assigned_teacher_id === currentUser.id);
          if (teacherClass) setSelectedClass(teacherClass.id);
        }
      }
    } catch (err) {
      console.error("Error fetching school settings or filters:", err);
    }
  };

  const checkHoliday = async () => {
    try {
      setHolidayInfo(null);
      if (!currentUser?.school_id) return;

      const { data, error } = await supabase
        .from('school_calendar')
        .select('title, event_type, school_branch_id')
        .eq('school_id', currentUser.school_id)
        .eq('event_type', 'holiday')
        .eq('event_date', selectedDate);

      if (error) throw error;

      if (data && data.length > 0) {
        const match =
          data.find((d: any) => d.school_branch_id === selectedBranch) ||
          data.find((d: any) => !d.school_branch_id) ||
          data[0];
        setHolidayInfo({ title: match.title });
      }
    } catch (err) {
      console.error("Error checking holiday calendar:", err);
    }
  };

  const fetchAttendanceInsights = async (students: any[], pendingMap: { [key: string]: string }) => {
    try {
      if (students.length === 0) {
        setConsecutiveAbsences({});
        setMonthlyPercent({});
        return;
      }

      const studentIds = students.map((s) => s.id);
      const startOfMonth = selectedDate.slice(0, 7) + '-01';

      const { data, error } = await supabase
        .from('attendance')
        .select('student_id, attendance_date, status')
        .in('student_id', studentIds)
        .gte('attendance_date', startOfMonth)
        .lte('attendance_date', selectedDate)
        .order('attendance_date', { ascending: false });

      if (error) throw error;

      const byStudent: { [key: string]: { date: string; status: string }[] } = {};
      (data || []).forEach((row: any) => {
        if (!byStudent[row.student_id]) byStudent[row.student_id] = [];
        byStudent[row.student_id].push({ date: row.attendance_date, status: row.status });
      });

      const consecutive: { [key: string]: number } = {};
      const percent: { [key: string]: number } = {};

      studentIds.forEach((id) => {
        const history = byStudent[id] || [];
        const todaysPending = pendingMap[id];
        const records = history.filter((r) => r.date !== selectedDate);
        if (todaysPending) {
          records.unshift({ date: selectedDate, status: todaysPending });
        } else if (history.find((r) => r.date === selectedDate)) {
          records.unshift(history.find((r) => r.date === selectedDate)!);
        }

        let streak = 0;
        for (const r of records) {
          if (r.status === 'Absent') streak++;
          else break;
        }
        consecutive[id] = streak;

        const total = records.length;
        const presentCount = records.filter((r) => r.status === 'Present' || r.status === 'Late').length;
        percent[id] = total > 0 ? Math.round((presentCount / total) * 100) : 100;
      });

      setConsecutiveAbsences(consecutive);
      setMonthlyPercent(percent);
    } catch (err) {
      console.error("Error computing attendance insights:", err);
    }
  };

  const fetchStudentsAndAttendance = async () => {
    setLoading(true);
    try {
      let students: any[] = [];

      let query = supabase
        .from('student_classes')
        .select(`
          student_id,
          class_id,
          classes ( id, class_name, grade, school_branch_id ),
          students (
            id,
            first_name,
            last_name,
            admission_number,
            gender,
            school_id,
            school_branch_id,
            parent_id
          )
        `);

      if (selectedClass !== "all") {
        query = query.eq('class_id', selectedClass);
      }

      const { data: relationData, error: relError } = await query;

      if (!relError && relationData && relationData.length > 0) {
        const map: { [id: string]: any } = {};
        relationData.forEach((item: any) => {
          if (item.students && item.student_id) {
            if (selectedBranch === "all" || item.students.school_branch_id === selectedBranch || item.classes?.school_branch_id === selectedBranch) {
              map[item.student_id] = {
                ...item.students,
                class_id: item.class_id,
                class_name: item.classes?.class_name || 'N/A',
                school_branch_id: item.students.school_branch_id || item.classes?.school_branch_id
              };
            }
          }
        });
        students = Object.values(map);
      } else {
        let studentQuery = supabase
          .from('students')
          .select('id, first_name, last_name, admission_number, gender, school_id, school_branch_id, parent_id');

        if (selectedBranch !== "all") {
          studentQuery = studentQuery.eq('school_branch_id', selectedBranch);
        }

        const { data: allStudents } = await studentQuery;
        students = (allStudents || []).map(s => ({
          ...s,
          class_id: selectedClass !== "all" ? selectedClass : null,
          class_name: classesList.find(c => c.id === selectedClass)?.class_name || 'General'
        }));
      }

      students.sort((a, b) => (a.first_name || '').localeCompare(b.first_name || ''));
      setStudentsList(students);

      const initialMap: { [key: string]: string } = {};
      const initialRemarks: { [key: string]: string } = {};
      students.forEach((s: any) => {
        initialMap[s.id] = 'Present';
      });

      let attQuery = supabase
        .from('attendance')
        .select('*')
        .eq('attendance_date', selectedDate);

      if (selectedClass !== "all") {
        attQuery = attQuery.eq('class_id', selectedClass);
      }

      const { data: attData, error: attError } = await attQuery;

      if (!attError && attData) {
        attData.forEach((record: any) => {
          if (record.student_id) {
            initialMap[record.student_id] = record.status;
            if (record.remarks) initialRemarks[record.student_id] = record.remarks;
          }
        });
      }

      setHasExistingRecords(!!(attData && attData.length > 0));
      setAttendanceMap(initialMap);
      setRemarksMap(initialRemarks);
      setEditingMap({});
      fetchAttendanceInsights(students, initialMap);
    } catch (err) {
      console.error("Error fetching students/attendance:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllRosterForReports = async () => {
    try {
      const { data: relationData, error } = await supabase
        .from('student_classes')
        .select(`
          student_id,
          class_id,
          classes ( id, class_name, grade, school_branch_id ),
          students ( id, first_name, last_name, admission_number, school_branch_id )
        `);

      if (!error && relationData && relationData.length > 0) {
        const rosterMap: { [key: string]: any } = {};
        relationData.forEach((item: any) => {
          if (!item.students || !item.student_id) return;
          const branchMatch =
            selectedBranch === "all" ||
            item.students.school_branch_id === selectedBranch ||
            item.classes?.school_branch_id === selectedBranch;
          const classMatch = selectedClass === "all" || item.class_id === selectedClass;

          if (branchMatch && classMatch) {
            const key = `${item.student_id}_${item.class_id || 'none'}`;
            rosterMap[key] = {
              id: item.student_id,
              first_name: item.students.first_name,
              last_name: item.students.last_name,
              admission_number: item.students.admission_number,
              class_id: item.class_id,
              class_name: item.classes?.class_name || 'N/A',
              school_branch_id: item.students.school_branch_id || item.classes?.school_branch_id
            };
          }
        });
        const list = Object.values(rosterMap).sort((a, b) =>
          (a.first_name || '').localeCompare(b.first_name || '')
        );
        setAllRosterStudents(list);
      } else {
        setAllRosterStudents(studentsList);
      }
    } catch (err) {
      console.error("Error fetching full class roster for reports:", err);
    }
  };

  const getDateRange = () => {
    const end = new Date(selectedDate);
    const daysCount = reportTimeframe === 'weekly' ? 7 : 30;
    const start = new Date(end);
    start.setDate(end.getDate() - (daysCount - 1));

    const dates: string[] = [];
    const cursor = new Date(start);
    while (cursor <= end) {
      dates.push(cursor.toISOString().split('T')[0]);
      cursor.setDate(cursor.getDate() + 1);
    }
    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
      dates
    };
  };

  const fetchReportHistory = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      let query = supabase
        .from('attendance')
        .select('*, students(first_name, last_name, admission_number, school_branch_id), classes(class_name, school_branch_id)')
        .gte('attendance_date', startDate)
        .lte('attendance_date', endDate);

      if (selectedClass !== 'all') {
        query = query.eq('class_id', selectedClass);
      }

      const { data, error } = await query.order('attendance_date', { ascending: false });
      if (error) throw error;

      const filtered = (data || []).filter((rec: any) => {
        if (selectedBranch === 'all') return true;
        return (
          rec.school_branch_id === selectedBranch ||
          rec.students?.school_branch_id === selectedBranch ||
          rec.classes?.school_branch_id === selectedBranch
        );
      });

      setHistoryRecords(filtered);
    } catch (err) {
      console.error("Error fetching report history:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentProfileHistory = async (student: any) => {
    setSelectedStudentProfile(student);
    try {
      const { data } = await supabase
        .from('attendance')
        .select('*')
        .eq('student_id', student.id)
        .order('attendance_date', { ascending: false });

      if (data) setStudentAttendanceHistory(data);
    } catch (err) {
      console.error("Error fetching student profile:", err);
    }
  };

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
    if (status !== 'Late' && status !== 'Excused') {
      setEditingMap(prev => ({ ...prev, [studentId]: false }));
    }
  };

  const toggleEdit = (studentId: string) => {
    setEditingMap(prev => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  const handleMarkAll = (status: string) => {
    const updatedMap = { ...attendanceMap };
    studentsList.forEach(student => {
      updatedMap[student.id] = status;
    });
    setAttendanceMap(updatedMap);
    setEditingMap({});
  };

  const normalizeWaPhone = (raw?: string | null) => {
    if (!raw) return "";
    let digits = String(raw).replace(/\D/g, "");
    if (digits.startsWith("0") && digits.length === 10) {
      digits = `251${digits.slice(1)}`;
    }
    return digits;
  };

 const buildAbsenceWhatsAppText = (student: any, streak: number) => {
    const fullName = `${student.first_name || ""} ${student.last_name || ""}`.trim();
    const className = student.class_name || "";
    const remark = remarksMap[student.id] ? ` (${remarksMap[student.id]})` : "";

    const resolvedSchoolName =
      schoolName ||
      schoolSettings?.school_name ||
      currentUser?.school_name ||
      "School";
    const schoolTag = `${String(resolvedSchoolName).trim()}@maamulX`;

    if (language === "so") {
      return `Asc Waalid sharaf leh, waxaan kugu wargelinaynaa in ilmahaaga *${fullName}* (${className}) uu maqnaa taariikhda *${selectedDate}*${remark}.${
        streak >= 2 ? ` Waa maalintii *${streak}*aad ee maqnaansho isdaba-joog ah.` : ""
      } Fadlan nala soo xiriir haddii uu jiro cudur-daar.\n\n— *${schoolTag}*`;
    }
    if (language === "am") {
      return `ሰላም ወላጅ፣ ልጅዎ *${fullName}* (${className}) በቀን *${selectedDate}* ከትምህርት ቤት ቀርተዋል${remark}.${
        streak >= 2 ? ` ይህ *${streak}*ኛ ተከታታይ ቀን ነው።` : ""
      } እባክዎ ያሳውቁን።\n\n— *${schoolTag}*`;
    }
    return `Hello Parent, please be informed that your child *${fullName}* (${className}) was marked *Absent* on *${selectedDate}*${remark}.${
      streak >= 2 ? ` (${streak} consecutive absences).` : ""
    } Please contact the school if there is a reason.\n\n— *${schoolTag}*`;
  };

  const handleRequestPairingCode = async () => {
    const cleanPhone = normalizeWaPhone(schoolWhatsappNumber);
    if (!cleanPhone) {
      setWaStatusError("Fadlan geli lambarka WhatsApp-ka dugsiga (tusaale: 251915000000).");
      return;
    }
    try {
      setWaLoadingSession(true);
      setWaStatusError('');
      try {
        localStorage.setItem('maamulx_wa_phone', schoolWhatsappNumber);
      } catch {
        // ignore storage errors
      }
      const schoolKey = currentUser?.school_id || 'default_school';
      const res = await fetch(`${WA_BRIDGE_URL}/api/whatsapp/pair-phone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schoolId: schoolKey, phone: cleanPhone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate pairing code");
      setWaPairingCode(data.pairingCode || '');
    } catch (err: any) {
      setWaStatusError(err.message || "Khalad ayaa dhacay.");
    } finally {
      setWaLoadingSession(false);
    }
  };

  const handleDisconnectWhatsappWeb = async () => {
    try {
      await fetch(`${WA_BRIDGE_URL}/api/whatsapp/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schoolId: currentUser?.school_id || 'default_school' }),
      });
    } catch {
      // ignore network error on disconnect
    }
    setWhatsappConnected(false);
    setWaQrDataUrl('');
    setWaPairingCode('');
    try {
      localStorage.removeItem('maamulx_wa_connected');
    } catch {
      // ignore storage errors
    }
  };

 const notifyParentsOfAbsence = async (absentStudents: any[]) => {
    if (absentStudents.length === 0) return;

    try {
      const parentIds = absentStudents.map((s) => s.parent_id).filter(Boolean);
      let parentById: Record<string, any> = {};

      if (parentIds.length > 0) {
        const { data: parentRows, error: parentErr } = await supabase
          .from('parents')
          .select('*')
          .in('id', parentIds);

        if (parentErr) throw parentErr;
        (parentRows || []).forEach((p: any) => {
          parentById[p.id] = p;
        });
      }

      const notificationRows = absentStudents
        .map((student) => {
          const parent = parentById[student.parent_id];
          if (!parent || !parent.user_id) return null;

          return {
            user_id: parent.user_id,
            title: parentMessageLanguage === 'so' ? 'Ogeysiin Maqnaansho' : parentMessageLanguage === 'am' ? 'የመቅረት ማሳወቂያ' : 'Absence Notice',
            message:
              parentMessageLanguage === 'so'
                ? `Ardaygaaga ${student.first_name} ${student.last_name} ayaa maqnaa maanta (${formatAttendanceDate(selectedDate)}).`
                : parentMessageLanguage === 'am'
                ? `ልጅዎ ${student.first_name} ${student.last_name} ዛሬ (${formatAttendanceDate(selectedDate)}) አልተገኙም።`
                : `Your child ${student.first_name} ${student.last_name} was marked absent today (${formatAttendanceDate(selectedDate)}).`,
            category: 'attendance',
            priority: (consecutiveAbsences[student.id] || 0) >= 2 ? 'high' : 'normal',
            school_id: student.school_id || currentUser?.school_id || null,
            school_branch_id: student.school_branch_id || null,
            entity_type: 'student',
            entity_id: student.id,
            source: 'school',
          };
        })
        .filter((row): row is NonNullable<typeof row> => row !== null);

      if (notificationRows.length > 0) {
        const { error: notifErr } = await supabase.from('notifications').insert(notificationRows);
        if (notifErr) throw notifErr;
      }

      const dispatchQueue: WhatsappDispatchItem[] = absentStudents.map((student) => {
        const parent = parentById[student.parent_id];
        const rawPhone =
          parent?.whatsapp_number ||
          parent?.phone ||
          parent?.phone_number ||
          student.parent_phone ||
          student.phone ||
          "";
        const phone = normalizeWaPhone(rawPhone);
        const streak = consecutiveAbsences[student.id] || 0;
        const msgText = buildAbsenceWhatsAppText(student, streak);

        return {
          studentId: student.id,
          studentName: `${student.first_name || ""} ${student.last_name || ""}`.trim(),
          className: student.class_name || "",
          parentName: parent?.full_name || parent?.name || "Waalid / Parent",
          phone,
          message: msgText,
          status: phone ? 'queued' : 'no_phone',
          error: undefined,
          url: "",
        };
      });

      setWhatsappItems(dispatchQueue);
      setShowWhatsappDrawer(true);

      const sendable = dispatchQueue.filter((item) => item.phone);
      if (sendable.length > 0) {
        const res = await fetch(`${WA_BRIDGE_URL}/api/whatsapp/send-bulk`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schoolId: currentUser?.school_id || 'default_school',
            messages: sendable.map((m) => ({
              phone: m.phone,
              text: m.message,
            })),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to dispatch WhatsApp messages");
        }

        const resultByPhone = new Map<string, any>();
        (data.results || []).forEach((r: any) => {
          resultByPhone.set(String(r.phone), r);
        });

        setWhatsappItems((prev) =>
          prev.map((row) => {
            if (!row.phone) {
              return { ...row, status: 'no_phone', error: undefined };
            }
            const resItem = resultByPhone.get(row.phone);
            if (resItem?.sent) {
              return { ...row, status: 'dispatched', error: undefined };
            }
            return {
              ...row,
              status: 'failed',
              error: resItem?.error || "Could not send message",
            };
          })
        );
      }
    } catch (err: any) {
      console.error("Error sending parent notifications:", err);
      setWhatsappItems((prev) =>
        prev.map((row) =>
          row.phone
            ? {
                ...row,
                status: 'failed',
                error: err?.message || "Bridge dispatch failed",
              }
            : row
        )
      );
      setFeedbackMessage({
        type: 'error',
        text: err?.message || "WhatsApp dirista ayaa fashilantay. Hubi in Setup WhatsApp ku xiran yahay.",
      });
    }
  };

  const logAttendanceAudit = async (records: any[]) => {
    try {
      const counts = records.reduce((acc: any, r: any) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
      }, {});

      await supabase.from('audit_logs').insert({
        user_id: currentUser?.id || null,
        action: 'attendance_bulk_save',
        table_name: 'attendance',
        record_id: selectedClass !== 'all' ? selectedClass : selectedDate,
        school_id: currentUser?.school_id || null,
        branch_id: null,
        school_branch_id: selectedBranch !== 'all' ? selectedBranch : null,
        new_data: { date: selectedDate, class_id: selectedClass, counts },
        metadata: { source: 'attendance_page' },
      });
    } catch (err) {
      console.error("Error writing audit log:", err);
    }
  };

  const performSave = async () => {
    setSaving(true);
    setFeedbackMessage(null);
    setShowOverwriteConfirm(false);

    try {
      const records = studentsList.map(student => ({
        student_id: student.id,
        class_id: student.class_id || (selectedClass !== "all" ? selectedClass : null),
        attendance_date: selectedDate,
        status: attendanceMap[student.id] || 'Present',
        remarks: remarksMap[student.id] || null,
        school_branch_id: student.school_branch_id || null
      })).filter(r => r.class_id);

      if (records.length === 0) {
        setSaving(false);
        setFeedbackMessage({ type: 'error', text: "Please select a specific class before saving attendance." });
        return;
      }

      const { error } = await supabase
        .from('attendance')
        .upsert(records, { onConflict: 'student_id,attendance_date,class_id' });

      if (error) throw error;

      logAttendanceAudit(records);

      if (notifyParents) {
        const absentStudents = studentsList.filter(
          (s) => (attendanceMap[s.id] || 'Present') === 'Absent'
        );
        await notifyParentsOfAbsence(absentStudents);
      }

      setFeedbackMessage({ type: 'success', text: t.successSave });
      setHasExistingRecords(true);
      setTimeout(() => setFeedbackMessage(null), 5000);

      fetchAttendanceInsights(studentsList, attendanceMap);
    } catch (err: any) {
      console.error("Error saving attendance:", err);
      setFeedbackMessage({ type: 'error', text: err.message || "Failed to save attendance." });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAttendance = () => {
    if (holidayInfo) {
      setFeedbackMessage({
        type: 'error',
        text: `${t.holidayWarning}: ${holidayInfo.title}`,
      });
      return;
    }

    if (hasExistingRecords) {
      setShowOverwriteConfirm(true);
      return;
    }

    performSave();
  };

  const filteredClassesList = useMemo(() => {
    return selectedBranch === "all"
      ? classesList
      : classesList.filter(cls => !cls.school_branch_id || cls.school_branch_id === selectedBranch);
  }, [classesList, selectedBranch]);

  const filteredStudents = useMemo(() => {
    return studentsList.filter(s => {
      const fullName = `${s.first_name || ''} ${s.last_name || ''}`.toLowerCase();
      const admNo = (s.admission_number || '').toLowerCase();
      const query = searchTerm.toLowerCase();
      const currentStatus = attendanceMap[s.id] || 'Present';

      return (fullName.includes(query) || admNo.includes(query)) &&
        (statusFilter === 'all' || currentStatus.toLowerCase() === statusFilter.toLowerCase());
    });
  }, [studentsList, searchTerm, statusFilter, attendanceMap]);

  const reportDates = useMemo(() => getDateRange().dates, [selectedDate, reportTimeframe]);

  const reportStudentMatrix = useMemo(() => {
    const statusByStudentDate: Record<string, Record<string, string>> = {};
    const extraStudents: Record<string, any> = {};

    historyRecords.forEach((rec) => {
      if (!rec.student_id || !rec.attendance_date) return;
      if (!statusByStudentDate[rec.student_id]) statusByStudentDate[rec.student_id] = {};
      statusByStudentDate[rec.student_id][rec.attendance_date] = rec.status;

      if (!extraStudents[rec.student_id]) {
        extraStudents[rec.student_id] = {
          id: rec.student_id,
          first_name: rec.students?.first_name || 'Unknown',
          last_name: rec.students?.last_name || '',
          admission_number: rec.students?.admission_number || 'N/A',
          class_id: rec.class_id,
          class_name: rec.classes?.class_name || 'N/A',
        };
      }
    });

    const baseList = allRosterStudents.length > 0 ? allRosterStudents : Object.values(extraStudents);
    const mergedById = new Map<string, any>();
    baseList.forEach((st) => mergedById.set(st.id, st));
    Object.values(extraStudents).forEach((st) => {
      if (!mergedById.has(st.id)) mergedById.set(st.id, st);
    });

    const query = searchTerm.toLowerCase();
    const rows = Array.from(mergedById.values()).filter((st) => {
      const fullName = `${st.first_name || ''} ${st.last_name || ''}`.toLowerCase();
      const admNo = (st.admission_number || '').toLowerCase();
      return fullName.includes(query) || admNo.includes(query);
    });

    return rows.map((st) => {
      const dayMap = statusByStudentDate[st.id] || {};
      const markedDays = reportDates.filter((d) => Boolean(dayMap[d]));
      const presentEquivalent = markedDays.filter(
        (d) => dayMap[d] === 'Present' || dayMap[d] === 'Late'
      ).length;
      const pct = markedDays.length > 0 ? Math.round((presentEquivalent / markedDays.length) * 100) : null;

      return {
        ...st,
        dayMap,
        pct,
      };
    });
  }, [allRosterStudents, historyRecords, reportDates, searchTerm]);

  const classSummaryRows = useMemo(() => {
    const targetClasses =
      selectedClass === 'all'
        ? filteredClassesList
        : filteredClassesList.filter((c) => c.id === selectedClass);

    return targetClasses.map((cls) => {
      const clsStudentsCount = (allRosterStudents.length > 0 ? allRosterStudents : studentsList).filter(
        (s) => s.class_id === cls.id
      ).length;
      const clsRecords = historyRecords.filter((r) => r.class_id === cls.id);

      const perDay: Record<string, { present: number; total: number }> = {};
      reportDates.forEach((dt) => {
        const dayRecs = clsRecords.filter((r) => r.attendance_date === dt);
        const present = dayRecs.filter((r) => r.status === 'Present' || r.status === 'Late').length;
        perDay[dt] = { present, total: dayRecs.length };
      });

      const totalMarked = clsRecords.length;
      const totalPresentLike = clsRecords.filter(
        (r) => r.status === 'Present' || r.status === 'Late'
      ).length;
      const avgPct = totalMarked > 0 ? Math.round((totalPresentLike / totalMarked) * 100) : null;

      return {
        id: cls.id,
        class_name: cls.class_name,
        grade: cls.grade || 'General',
        studentCount: clsStudentsCount,
        perDay,
        avgPct,
      };
    });
  }, [filteredClassesList, selectedClass, allRosterStudents, studentsList, historyRecords, reportDates]);

  const presentCount = Object.values(attendanceMap).filter(status => status === 'Present').length;
  const absentCount = Object.values(attendanceMap).filter(status => status === 'Absent').length;
  const lateCount = Object.values(attendanceMap).filter(status => status === 'Late').length;
  const excusedCount = Object.values(attendanceMap).filter(status => status === 'Excused').length;

  const cardClassName = `relative min-w-0 rounded-2xl p-3 sm:p-4 lg:p-6 shadow-2xl transition-all duration-300 hover:-translate-y-0.5 backdrop-blur-md overflow-hidden ${
    darkMode
      ? 'bg-[#111827]/90 border border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,0.15)]'
      : 'bg-white/95 border border-blue-500/20 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]'
  }`;

  const renderStatusCodeBadge = (status?: string) => {
    if (!status) return <span className="text-slate-500">—</span>;
    if (status === 'Present') {
      return <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold text-[10px]">P</span>;
    }
    if (status === 'Absent') {
      return <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 font-bold text-[10px]">A</span>;
    }
    if (status === 'Late') {
      return <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold text-[10px]">L</span>;
    }
    return <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 font-bold text-[10px]">E</span>;
  };

  return (
   <div
      className={`relative min-h-screen w-full min-w-0 p-2 sm:p-3 lg:p-4 space-y-2 sm:space-y-3 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode
          ? "bg-[#0B1120] text-[#F8FAFC]"
          : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      <style>{`
        @keyframes attendanceFadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @media (max-width: 640px) {
          .page-modal-backdrop { align-items: stretch; }
          .page-modal-panel { max-width: 100%; width: 100%; border-left: 0; }
          input, select, textarea, button { min-height: 36px; }
          .attendance-mobile-table { width: 100% !important; min-width: 0 !important; table-layout: fixed; border-collapse: separate; border-spacing: 0 10px; }
          .attendance-mobile-table thead { display: none; }
          .attendance-mobile-table tbody { display: block; width: 100%; }
          .attendance-mobile-table tbody tr { display: block; width: 100%; padding: 10px 12px; margin: 0 0 10px; border: 1px solid rgba(148,163,184,.25); border-radius: 14px; background: rgba(148,163,184,.045); }
          .attendance-mobile-table tbody td { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; width: 100%; min-width: 0; padding: 9px 2px !important; border: 0 !important; border-bottom: 1px solid rgba(148,163,184,.14) !important; white-space: normal !important; text-align: right; overflow-wrap: anywhere; }
          .attendance-mobile-table tbody td:last-child { border-bottom: 0 !important; }
          .attendance-mobile-table tbody td::before { content: attr(data-label); flex: 0 0 38%; max-width: 42%; text-align: left; font-size: 10px; line-height: 1.4; font-weight: 700; letter-spacing: .035em; text-transform: uppercase; opacity: .68; }
          .attendance-mobile-table tbody td[colspan] { display: block; text-align: center; }
          .attendance-mobile-table tbody td[colspan]::before { content: none; }
          .attendance-mobile-table .mobile-matrix-cell { justify-content: space-between; }
          .attendance-mobile-table .monthly-expand-toggle { display: inline-flex !important; }
          .attendance-mobile-table .monthly-detail-cell { display: none !important; }
          .attendance-mobile-table tr.monthly-row-expanded .monthly-detail-cell { display: flex !important; }
          .attendance-report-actions { display: grid !important; grid-template-columns: repeat(2,minmax(0,1fr)); width: 100%; }
          .attendance-report-actions button { min-width: 0; width: 100%; justify-content: center; white-space: normal; text-align: center; line-height: 1.25; padding: 9px 7px !important; }
          .attendance-report-actions button:last-child { grid-column: 1 / -1; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; transition-duration: 0.01ms !important; }
        }
      `}</style>
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",
                background:
                  "radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)",
                boxShadow:
                  "inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)",
              }}
            />
            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background:
                  "radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(59, 130, 246, 0.4)",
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
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${
              darkMode ? "0.22" : "0.08"
            }), transparent)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode ? "rgba(255, 255, 255, 0.07)" : "rgba(15, 23, 42, 0.035)"
            } 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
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
          <g
            filter="url(#glow)"
            style={{
              stroke: "url(#waveRibbonGrad)",
              strokeWidth: darkMode ? "2px" : "1.2px",
              fill: "none",
              opacity: darkMode ? 0.95 : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path
              d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365"
              opacity="0.7"
            />
            <path
              d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350"
              opacity="0.4"
            />
          </g>
        </svg>
      </div>

      <div
        className={`w-full min-w-0 max-w-none p-3 sm:p-4 lg:p-6 rounded-2xl sm:rounded-3xl border shadow-sm relative overflow-hidden animate-[attendanceFadeIn_.35s_ease-out] ${
          darkMode
            ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30"
            : "bg-blue-10 border-blue-200"
        }`}
      >
        <div className="relative z-10 space-y-4 sm:space-y-5 lg:space-y-6 w-full max-w-7xl mx-auto min-w-0">

         {/* Header & Tabs */}
<div className="flex flex-col gap-3 sm:gap-4 xl:flex-row xl:items-center xl:justify-between min-w-0">
  <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
    <div
      className={`h-10 w-10 sm:h-12 sm:w-12 flex shrink-0 items-center justify-center rounded-xl sm:rounded-2xl ${
        darkMode
          ? "bg-blue-500/15 text-blue-300 border border-blue-400/20"
          : "bg-blue-50 text-blue-700 border border-blue-200"
      }`}
    >
      <CalendarCheck className="h-5 w-5 sm:h-[25px] sm:w-[25px]" />
    </div>

    <div className="min-w-0 flex-1">
      <h1 className="truncate text-lg sm:text-2xl lg:text-3xl font-bold tracking-tight">
        {t.title}
      </h1>
      <p
        className={`mt-0.5 sm:mt-1 line-clamp-2 text-xs sm:text-sm ${
          darkMode ? "text-slate-400" : "text-slate-500"
        }`}
      >
        {t.subtitle}
      </p>
    </div>
  </div>

  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 w-full xl:w-auto shrink-0">
    <button
      type="button"
      onClick={() => setShowWhatsappSetupModal(true)}
      className={`inline-flex h-10 sm:h-11 items-center justify-center gap-2 px-3.5 rounded-2xl text-xs sm:text-sm font-bold border transition cursor-pointer min-w-0 ${
        whatsappConnected
          ? "bg-emerald-600/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-600/25"
          : darkMode
          ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800"
          : "bg-white border-slate-300 text-slate-800 hover:bg-slate-50"
      }`}
    >
      <Settings
        size={15}
        className={`shrink-0 ${
          whatsappConnected ? "text-emerald-400" : "text-blue-500"
        }`}
      />
      <span className="truncate">{t.setupWhatsapp}</span>
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${
          whatsappConnected ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
        }`}
      />
    </button>

    <div
      className={`grid grid-cols-2 sm:inline-flex items-center p-1 rounded-2xl border w-full sm:w-auto ${
        darkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-slate-200 border-slate-300"
      }`}
    >
      <button
        type="button"
        onClick={() => setActiveTab("take")}
        className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-sm font-bold transition cursor-pointer min-w-0 ${
          activeTab === "take"
            ? "bg-blue-600 text-white shadow-lg"
            : darkMode
            ? "text-slate-400 hover:text-white"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <CalendarCheck size={16} className="shrink-0" />
        <span className="truncate">{t.takeAttendanceTab}</span>
      </button>

      <button
        type="button"
        onClick={() => setActiveTab("view")}
        className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-sm font-bold transition cursor-pointer min-w-0 ${
          activeTab === "view"
            ? "bg-blue-600 text-white shadow-lg"
            : darkMode
            ? "text-slate-400 hover:text-white"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <BarChart3 size={16} className="shrink-0" />
        <span className="truncate">{t.viewReportsTab}</span>
      </button>
    </div>
  </div>
</div>

          {feedbackMessage && (
            <div className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
              feedbackMessage.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}>
              {feedbackMessage.type === 'success' ? <CheckCircle2 size={20} /> : <ShieldAlert size={20} />}
              <span className="text-xs sm:text-sm font-semibold">{feedbackMessage.text}</span>
            </div>
          )}

          {activeTab === 'take' && holidayInfo && (
            <div className="p-4 rounded-xl border flex items-center gap-3 bg-amber-500/10 border-amber-500/30 text-amber-400">
              <AlertTriangle size={20} />
              <span className="text-xs sm:text-sm font-semibold">
                {t.holidayWarning}: {holidayInfo.title}
              </span>
            </div>
          )}

          {/* ================= TAB 1: TAKE ATTENDANCE ================= */}
          {activeTab === 'take' && (
            <>
              <div className={`${cardClassName} flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4`}>
                <div className="flex items-center gap-3 w-full xl:w-auto min-w-0">
                  <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800 border-slate-700 text-blue-400' : 'bg-slate-100 border-slate-200 text-blue-600'}`}>
                    <Calendar size={22} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black tracking-wide uppercase">{t.calendarIntegration}</h3>
                    <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {t.calendarMode}: <span className="font-bold uppercase">{calendarType === 'ETH' ? (language === 'so' ? 'Jadwalka Itoobiya (ETH)' : language === 'am' ? 'የኢትዮጵያ ቀን መቁጠሪያ (ETH)' : 'Ethiopian Calendar (ETH)') : (language === 'so' ? 'Jadwalka Miilaadiga (GR)' : language === 'am' ? 'የጎርጎርዮሳዊ ቀን መቁጠሪያ (GR)' : 'Gregorian Calendar (GR)')}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 w-full lg:flex-1 lg:max-w-3xl">
                  <div className={`px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">{`1. ${t.academicYearLabel}`}</span>
                    <input
                      type="text"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-full bg-transparent font-black text-xs sm:text-sm outline-none mt-0.5"
                      placeholder="2026"
                    />
                  </div>

                  {calendarType === 'ETH' ? (
                    <>
                      <div className={`px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-slate-200'}`}>
                        <span className="block text-[10px] uppercase font-bold text-slate-400">{`2. ${t.ethiopianMonthLabel}`}</span>
                        <select
                          value={ethMonth}
                          onChange={(e) => updateEthiopianSelectedDate(e.target.value, Math.min(ethDay, e.target.value === 'Pagume' ? 5 : 30))}
                          className="w-full bg-transparent font-bold text-xs sm:text-sm outline-none cursor-pointer text-inherit mt-0.5"
                        >
                          {ethiopianMonths.map((m) => (
                            <option key={m.name} value={m.name} className="bg-slate-900 text-white">{m.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className={`px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-slate-200'}`}>
                        <span className="block text-[10px] uppercase font-bold text-slate-400">{`3. ${t.daySelectorLabel}`}</span>
                        <select
                          value={ethDay}
                          onChange={(e) => updateEthiopianSelectedDate(ethMonth, Number(e.target.value))}
                          className="w-full bg-transparent font-bold text-xs sm:text-sm outline-none cursor-pointer text-inherit mt-0.5"
                        >
                          {Array.from({ length: ethMonth === 'Pagume' ? 5 : 30 }, (_, i) => i + 1).map((d) => (
                            <option key={d} value={d} className="bg-slate-900 text-white">Day {d}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  ) : (
                    <div className={`sm:col-span-2 px-3 py-2 rounded-xl border flex items-center justify-between ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-slate-400">{`2 & 3. ${t.gregorianDateLabel}`}</span>
                        <input
                          type="date"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className={`w-full bg-transparent font-bold text-xs sm:text-sm outline-none cursor-pointer mt-0.5 ${darkMode ? 'text-white' : 'text-slate-900'}`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                {!isTeacher && (
                  <div className={cardClassName}>
                    <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      <Building2 size={14} className="text-blue-500" /> {t.selectBranch}
                    </label>
                    <select
                      value={selectedBranch}
                      onChange={(e) => { setSelectedBranch(e.target.value); setSelectedClass("all"); }}
                      className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm border outline-none cursor-pointer ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900 font-medium'}`}
                    >
                      <option value="all">{t.allBranches}</option>
                      {branchesList.map((branch) => (
                        <option key={branch.id} value={branch.id}>{branch.branch_name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className={cardClassName}>
                  <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t.selectClass}</label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    disabled={isTeacher}
                    className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm border outline-none cursor-pointer ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900 font-medium'} ${isTeacher ? 'opacity-75 cursor-not-allowed' : ''}`}
                  >
                    {!isTeacher && <option value="all">{t.allClasses}</option>}
                    {filteredClassesList.map((cls) => (
                      <option key={cls.id} value={cls.id}>{cls.class_name} ({cls.grade || 'General'})</option>
                    ))}
                  </select>
                </div>

                <div className={`${cardClassName} flex items-center justify-between`}>
                  <div>
                    <p className={`text-xs uppercase tracking-wider font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t.presentToday}</p>
                    <h3 className="text-xl font-black mt-1 text-emerald-500">
                      {presentCount} <span className={`text-xs font-normal ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>/ {studentsList.length}</span>
                    </h3>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"><UserCheck size={20} /></div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
                <div className={`${cardClassName} py-3 px-4 flex items-center justify-between`}>
                  <span className="text-xs font-semibold text-rose-400">Absent: {absentCount}</span>
                  <UserX size={16} className="text-rose-400" />
                </div>
                <div className={`${cardClassName} py-3 px-4 flex items-center justify-between`}>
                  <span className="text-xs font-semibold text-amber-400">Late: {lateCount}</span>
                  <Clock size={16} className="text-amber-400" />
                </div>
                <div className={`${cardClassName} py-3 px-4 flex items-center justify-between`}>
                  <span className="text-xs font-semibold text-blue-400">Excused: {excusedCount}</span>
                  <CheckCircle2 size={16} className="text-blue-400" />
                </div>
                <div className={`${cardClassName} py-3 px-4 flex items-center justify-between`}>
                  <button
                    type="button"
                    onClick={handleSaveAttendance}
                    disabled={saving}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-1.5 rounded-lg transition shadow-md cursor-pointer"
                  >
                    {saving ? <Loader2 className="animate-spin inline" size={14} /> : <Save size={14} className="inline mr-1" />} {t.saveAttendance}
                  </button>
                </div>
              </div>

              <div className={`${cardClassName} flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4`}>
                <div className={`flex items-center gap-3 px-3 py-2 rounded-xl border w-full lg:w-1/2 ${darkMode ? 'bg-[#1F2937] border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <Search size={18} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-transparent outline-none text-xs sm:text-sm text-inherit"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap sm:justify-end w-full xl:w-auto">
                  <label className="flex items-start sm:items-center gap-2 text-xs font-semibold cursor-pointer select-none min-w-0">
                    <input
                      type="checkbox"
                      checked={notifyParents}
                      onChange={(e) => setNotifyParents(e.target.checked)}
                      className="accent-blue-600 w-4 h-4 cursor-pointer"
                    />
                    {t.notifyParentsLabel}
                  </label>
                  <label className={`flex flex-wrap items-center gap-2 text-xs font-semibold min-w-0 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <span>{t.parentLanguageLabel}</span>
                    <select
                      value={parentMessageLanguage}
                      onChange={(e) => setParentMessageLanguage(e.target.value as 'so' | 'en' | 'am')}
                      disabled={!notifyParents}
                      className={`px-2.5 py-1.5 rounded-lg border outline-none max-w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'} disabled:opacity-50`}
                    >
                      <option value="so">Somali</option>
                      <option value="en">English</option>
                      <option value="am">አማርኛ</option>
                    </select>
                  </label>

                  {whatsappItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowWhatsappDrawer(true)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                    >
                      <MessageSquare size={13} /> WhatsApp ({whatsappItems.length})
                    </button>
                  )}

                  <button type="button" onClick={() => handleMarkAll('Present')} className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold transition cursor-pointer">
                    {t.markAllPresent}
                  </button>
                  <button type="button" onClick={() => handleMarkAll('Absent')} className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold transition cursor-pointer">
                    {t.markAllAbsent}
                  </button>
                </div>
              </div>

              <div className={cardClassName}>
                <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-xl">
                  <table className="attendance-mobile-table w-full min-w-[680px] text-left border-collapse">
                    <thead>
                      <tr className={`border-b text-xs uppercase tracking-wider ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-300 text-slate-700'}`}>
                        <th className="py-3 px-4">{t.rollNo}</th>
                        <th className="py-3 px-4">{t.studentName}</th>
                        <th className="py-3 px-4">{t.classNameHeader}</th>
                        <th className="py-3 px-4 text-center">{t.attendancePercent}</th>
                        <th className="py-3 px-4 text-center">{t.status}</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y text-xs sm:text-sm ${darkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
                      {loading ? (
                        Array.from({ length: 6 }, (_, index) => (
                          <tr key={`attendance-skeleton-${index}`} className="animate-pulse">
                            <td className="py-4 px-4"><div className={`h-3 w-12 rounded ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} /></td>
                            <td className="py-4 px-4"><div className={`h-3 w-32 max-w-full rounded ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} /><div className={`h-2 w-20 mt-2 rounded ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} /></td>
                            <td className="py-4 px-4"><div className={`h-3 w-20 rounded ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} /></td>
                            <td className="py-4 px-4"><div className={`h-5 w-12 mx-auto rounded ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} /></td>
                            <td className="py-4 px-4"><div className={`h-7 w-24 mx-auto rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} /></td>
                          </tr>
                        ))
                      ) : filteredStudents.length > 0 ? (
                        filteredStudents.map((student) => {
                          const currentStatus = attendanceMap[student.id] || 'Present';
                          const isEditing = editingMap[student.id];
                          const streak = consecutiveAbsences[student.id] || 0;
                          const percent = monthlyPercent[student.id];

                          return (
                            <tr key={student.id} className="hover:bg-blue-500/5 transition">
                              <td data-label={t.rollNo} className="py-3 px-4 font-medium">{student.admission_number || 'N/A'}</td>
                              <td data-label={t.studentName} className="py-3 px-4 font-bold">
                                <div className="flex flex-col gap-1">
                                  <button
                                    type="button"
                                    onClick={() => fetchStudentProfileHistory(student)}
                                    className="text-blue-400 hover:underline flex items-center gap-1.5 text-left cursor-pointer"
                                  >
                                    {`${student.first_name || ''} ${student.last_name || ''}`}
                                    <Eye size={14} className="opacity-60" />
                                  </button>

                                  {streak >= 3 && (
                                    <span className="inline-flex items-center gap-1 w-fit px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                      <AlertTriangle size={11} /> {streak} {t.consecutiveAbsent}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td data-label={t.classNameHeader} className="py-3 px-4 text-slate-400">{student.class_name || 'N/A'}</td>

                              <td data-label={t.attendancePercent} className="py-3 px-4 text-center">
                                {percent !== undefined ? (
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                      percent >= 90
                                        ? 'bg-emerald-500/10 text-emerald-400'
                                        : percent >= 75
                                        ? 'bg-amber-500/10 text-amber-400'
                                        : 'bg-rose-500/10 text-rose-400'
                                    }`}
                                  >
                                    <TrendingUp size={11} /> {percent}%
                                  </span>
                                ) : (
                                  <span className="text-slate-500 text-[11px]">—</span>
                                )}
                              </td>

                              <td data-label={t.status} className="py-3 px-4 text-center">
                                <div className="flex flex-col items-center justify-center gap-2">
                                  {!isEditing ? (
                                    <div className="flex items-center gap-2">
                                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                                        currentStatus === 'Present' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                                        currentStatus === 'Absent' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' :
                                        currentStatus === 'Late' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                                        'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                                      }`}>
                                        {currentStatus} {remarksMap[student.id] ? `(${remarksMap[student.id]})` : ''}
                                      </span>
                                      <button type="button" onClick={() => toggleEdit(student.id)} className="p-1 rounded border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer">
                                        <Edit3 size={14} />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex flex-col gap-2 w-full max-w-xs">
                                      <div className="inline-flex flex-wrap rounded-xl p-1 border gap-1 bg-slate-800/80 border-slate-700 justify-center">
                                        {['Present', 'Absent', 'Late', 'Excused'].map((st) => (
                                          <button
                                            key={st}
                                            type="button"
                                            onClick={() => handleStatusChange(student.id, st)}
                                            className={`px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer ${
                                              currentStatus === st ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700'
                                            }`}
                                          >
                                            {st}
                                          </button>
                                        ))}
                                      </div>
                                      <input
                                        type="text"
                                        placeholder={t.reasonPlaceholder}
                                        value={remarksMap[student.id] || ''}
                                        onChange={(e) => setRemarksMap({ ...remarksMap, [student.id]: e.target.value })}
                                        className="w-full text-xs px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white outline-none"
                                      />
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr><td colSpan={5} className="py-12 text-center text-slate-400">{t.noStudentsFound}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 2: WEEKLY & MONTHLY TABLE VIEW ================= */}
          {activeTab === 'view' && (
            <div className="space-y-6">
              <div className={`${cardClassName} flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
                <div>
                  <h3 className="text-lg font-bold">{t.reportsTitle}</h3>
                  <p className="text-xs text-slate-400">
                    Range: {formatAttendanceDate(reportDates[0])} → {formatAttendanceDate(reportDates[reportDates.length - 1])} ({reportTimeframe === 'weekly' ? '7 Days' : '30 Days'})
                  </p>
                </div>

                <div className="attendance-report-actions flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReportTimeframe('weekly')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      reportTimeframe === 'weekly' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {t.weeklyFilter}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportTimeframe('monthly')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      reportTimeframe === 'monthly' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {t.monthlyFilter}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportLayout('student_matrix')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      reportLayout === 'student_matrix' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <Table2 size={14} /> {t.studentMatrixView}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportLayout('class_summary')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      reportLayout === 'class_summary' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <BarChart3 size={14} /> {t.classSummaryView}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportLayout('list')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer col-span-2 sm:col-span-1 ${
                      reportLayout === 'list' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <List size={14} /> {t.listView}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {!isTeacher && (
                  <div className={cardClassName}>
                    <label className="block text-xs uppercase font-semibold mb-1.5 text-slate-400">{t.selectBranch}</label>
                    <select
                      value={selectedBranch}
                      onChange={(e) => { setSelectedBranch(e.target.value); setSelectedClass("all"); }}
                      className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm border outline-none cursor-pointer ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                    >
                      <option value="all">{t.allBranches}</option>
                      {branchesList.map((b) => (
                        <option key={b.id} value={b.id}>{b.branch_name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className={cardClassName}>
                  <label className="block text-xs uppercase font-semibold mb-1.5 text-slate-400">{t.selectClass}</label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    disabled={isTeacher}
                    className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm border outline-none cursor-pointer ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                  >
                    {!isTeacher && <option value="all">{t.allClasses}</option>}
                    {filteredClassesList.map((c) => (
                      <option key={c.id} value={c.id}>{c.class_name}</option>
                    ))}
                  </select>
                </div>

                <div className={cardClassName}>
                  <label className="block text-xs uppercase font-semibold mb-1.5 text-slate-400">{t.selectDate}</label>
                  {calendarType === 'ETH' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={ethMonth}
                        onChange={(e) => updateEthiopianSelectedDate(e.target.value, Math.min(ethDay, e.target.value === 'Pagume' ? 5 : 30))}
                        className={`min-w-0 px-2 py-2 rounded-xl text-xs border outline-none ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                      >
                        {ethiopianMonths.map((month) => <option key={month.name} value={month.name}>{month.name}</option>)}
                      </select>
                      <select
                        value={ethDay}
                        onChange={(e) => updateEthiopianSelectedDate(ethMonth, Number(e.target.value))}
                        className={`min-w-0 px-2 py-2 rounded-xl text-xs border outline-none ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                      >
                        {Array.from({ length: ethMonth === 'Pagume' ? 5 : 30 }, (_, i) => i + 1).map((day) => <option key={day} value={day}>{day}</option>)}
                      </select>
                    </div>
                  ) : (
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm border outline-none cursor-pointer ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                    />
                  )}
                </div>
              </div>

              {loading ? (
                <div className={`${cardClassName} space-y-4 animate-pulse`} aria-label={t.loadingStudents}>
                  <div className="flex items-center justify-between gap-3">
                    <div className={`h-4 w-40 rounded ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
                    <div className={`h-4 w-20 rounded ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
                  </div>
                  {Array.from({ length: 7 }, (_, index) => (
                    <div key={`report-skeleton-${index}`} className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-lg ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
                      <div className={`h-3 flex-1 rounded ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
                      <div className={`h-3 w-14 rounded ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
                    </div>
                  ))}
                </div>
              ) : reportLayout === 'student_matrix' ? (
                <div className={cardClassName}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>Legend: <strong>P</strong> = Present, <strong>A</strong> = Absent, <strong>L</strong> = Late, <strong>E</strong> = Excused</span>
                    <span>Students: <strong>{reportStudentMatrix.length}</strong></span>
                  </div>
                  <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-xl">
                    <table className="attendance-mobile-table w-full min-w-[640px] text-left border-collapse text-xs">
                      <thead>
                        <tr className={`border-b uppercase tracking-wider ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-300 text-slate-700'}`}>
                          <th className={`py-2.5 px-3 sticky left-0 z-10 ${darkMode ? 'bg-[#111827]' : 'bg-white'}`}>{t.studentName}</th>
                          <th className="py-2.5 px-3">{t.classNameHeader}</th>
                          {reportDates.map((dt) => (
                            <th key={dt} className="py-2.5 px-2 text-center whitespace-nowrap">{formatAttendanceDate(dt, { day: '2-digit', month: 'short' })}</th>
                          ))}
                          <th className="py-2.5 px-3 text-center">{t.attendancePercent}</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${darkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
                        {reportStudentMatrix.length > 0 ? (
                          reportStudentMatrix.map((st) => (
                            <tr key={`${st.id}_${st.class_id || ''}`} className={`hover:bg-blue-500/5 ${reportTimeframe === 'monthly' && expandedMonthlyRows[st.id] ? 'monthly-row-expanded' : ''}`}>
                              <td data-label={t.studentName} className={`py-2.5 px-3 font-bold whitespace-nowrap sticky left-0 z-10 ${darkMode ? 'bg-[#111827]' : 'bg-white'}`}>
                                <div className="flex items-center justify-between gap-2 min-w-0">
                                  <span className="min-w-0 truncate">{`${st.first_name || ''} ${st.last_name || ''}`}</span>
                                  {reportTimeframe === 'monthly' && (
                                    <button
                                      type="button"
                                      className="monthly-expand-toggle hidden shrink-0 items-center justify-center rounded-lg p-1.5 border border-slate-500/30 bg-slate-500/10"
                                      aria-label={expandedMonthlyRows[st.id] ? 'Collapse attendance details' : 'Expand attendance details'}
                                      aria-expanded={!!expandedMonthlyRows[st.id]}
                                      onClick={() => setExpandedMonthlyRows((prev) => ({ ...prev, [st.id]: !prev[st.id] }))}
                                    >
                                      {expandedMonthlyRows[st.id] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </button>
                                  )}
                                </div>
                              </td>
                              <td data-label={t.classNameHeader} className="py-2.5 px-3 text-slate-400 whitespace-nowrap">{st.class_name || 'N/A'}</td>
                              {reportDates.map((dt) => (
                                <td key={dt} data-label={formatAttendanceDate(dt, { day: '2-digit', month: 'short' })} className={`${reportTimeframe === 'monthly' ? 'monthly-detail-cell' : ''} py-2 px-1.5 text-center whitespace-nowrap`}>
                                  {renderStatusCodeBadge(st.dayMap[dt])}
                                </td>
                              ))}
                              <td data-label={t.attendancePercent} className="py-2.5 px-3 text-center font-bold whitespace-nowrap">
                                {st.pct !== null ? `${st.pct}%` : '—'}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr><td colSpan={reportDates.length + 3} className="py-10 text-center text-slate-400">{t.noStudentRecords}</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : reportLayout === 'class_summary' ? (
                <div className={cardClassName}>
                  <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-xl">
                    <table className="attendance-mobile-table w-full min-w-[640px] text-left border-collapse text-xs">
                      <thead>
                        <tr className={`border-b uppercase tracking-wider ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-300 text-slate-700'}`}>
                          <th className={`py-2.5 px-3 sticky left-0 z-10 ${darkMode ? 'bg-[#111827]' : 'bg-white'}`}>{t.classNameHeader}</th>
                          <th className="py-2.5 px-3 text-center">{t.totalStudents}</th>
                          {reportDates.map((dt) => (
                            <th key={dt} className="py-2.5 px-2 text-center whitespace-nowrap">{formatAttendanceDate(dt, { day: '2-digit', month: 'short' })}</th>
                          ))}
                          <th className="py-2.5 px-3 text-center">{t.attendancePercent}</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${darkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
                        {classSummaryRows.length > 0 ? (
                          classSummaryRows.map((clsRow) => (
                            <tr key={clsRow.id} className="hover:bg-blue-500/5">
                              <td data-label={t.classNameHeader} className={`py-2.5 px-3 font-bold whitespace-nowrap sticky left-0 z-10 ${darkMode ? 'bg-[#111827]' : 'bg-white'}`}>
                                {clsRow.class_name}
                              </td>
                              <td data-label={t.totalStudents} className="py-2.5 px-3 text-center">{clsRow.studentCount}</td>
                              {reportDates.map((dt) => {
                                const dayStat = clsRow.perDay[dt];
                                return (
                                  <td key={dt} data-label={formatAttendanceDate(dt, { day: '2-digit', month: 'short' })} className="py-2 px-2 text-center whitespace-nowrap">
                                    {dayStat && dayStat.total > 0 ? `${dayStat.present}/${dayStat.total}` : '—'}
                                  </td>
                                );
                              })}
                              <td data-label={t.attendancePercent} className="py-2.5 px-3 text-center font-bold whitespace-nowrap">
                                {clsRow.avgPct !== null ? `${clsRow.avgPct}%` : '—'}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr><td colSpan={reportDates.length + 3} className="py-10 text-center text-slate-400">{t.noClassesFound}</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className={cardClassName}>
                  <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-xl">
                    <table className="attendance-mobile-table w-full min-w-[640px] text-left border-collapse">
                      <thead>
                        <tr className={`border-b text-xs uppercase tracking-wider ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-300 text-slate-700'}`}>
                          <th className="py-3 px-4">{t.date}</th>
                          <th className="py-3 px-4">{t.student}</th>
                          <th className="py-3 px-4">{t.class}</th>
                          <th className="py-3 px-4 text-center">Status</th>
                          <th className="py-3 px-4">{t.remarks}</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y text-xs sm:text-sm ${darkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
                        {historyRecords.length > 0 ? (
                          historyRecords.map((rec) => (
                            <tr key={rec.id} className="hover:bg-blue-500/5 transition">
                              <td data-label={t.date} className="py-3 px-4 font-medium">{formatAttendanceDate(rec.attendance_date)}</td>
                              <td data-label={t.student} className="py-3 px-4 font-bold">
                                {rec.students ? `${rec.students.first_name} ${rec.students.last_name}` : 'N/A'}
                              </td>
                              <td data-label={t.class} className="py-3 px-4 text-slate-400">{rec.classes?.class_name || 'N/A'}</td>
                              <td data-label="Status" className="py-3 px-4 text-center">
                                <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                                  rec.status === 'Present' ? 'bg-emerald-500/10 text-emerald-400' :
                                  rec.status === 'Absent' ? 'bg-rose-500/10 text-rose-400' :
                                  'bg-amber-500/10 text-amber-400'
                                }`}>
                                  {rec.status}
                                </span>
                              </td>
                              <td data-label={t.remarks} className="py-3 px-4 text-slate-400 italic">{rec.remarks || '-'}</td>
                            </tr>
                          ))
                        ) : (
                          <tr><td colSpan={5} className="py-12 text-center text-slate-400">{t.noReportRecords}</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= WHATSAPP LINKED DEVICE SETUP MODAL (ZERO REDIRECT) ================= */}
          {showWhatsappSetupModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm">
              <div
                className={`w-full max-w-2xl max-h-[94dvh] sm:max-h-[90vh] rounded-2xl border shadow-2xl overflow-y-auto sm:overflow-hidden animate-[attendanceFadeIn_.25s_ease-out] ${
                  darkMode
                    ? "bg-[#111827] border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-900"
                }`}
              >
                <div className="flex items-center justify-between px-5 py-3.5 bg-emerald-600 text-white">
                  <div className="flex items-center gap-2.5">
                    <QrCode size={20} />
                    <div>
                      <h2 className="text-sm font-black tracking-wide">{t.waModalTitle}</h2>
                      <p className="text-[11px] text-emerald-100">
                        {t.waModalSubtitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowWhatsappSetupModal(false)}
                    className="p-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="p-6 space-y-5">
                  <div
                    className={`p-3 rounded-xl border flex items-center justify-between text-xs font-bold ${
                      whatsappConnected
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                        : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          whatsappConnected ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
                        }`}
                      />
                      <span>
                        {whatsappConnected
                          ? t.waConnectedBanner
                          : t.waWaitingBanner}
                      </span>
                    </div>
                    {whatsappConnected && (
                      <button
                        type="button"
                        onClick={handleDisconnectWhatsappWeb}
                        className="text-rose-400 hover:underline cursor-pointer"
                      >
                        {t.waUnlinkDevice}
                      </button>
                    )}
                  </div>

                  {!whatsappConnected && (
                    <>
                      <div className="flex gap-2 p-1 rounded-xl bg-slate-900/80 border border-slate-800">
                        <button
                          type="button"
                          onClick={() => setWaSetupMode('qr')}
                          className={`flex-1 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                            waSetupMode === 'qr'
                              ? "bg-emerald-600 text-white"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {t.waTabQr}
                        </button>
                        <button
                          type="button"
                          onClick={() => setWaSetupMode('phone')}
                          className={`flex-1 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                            waSetupMode === 'phone'
                              ? "bg-emerald-600 text-white"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {t.waTabPhone}
                        </button>
                      </div>

                      {waStatusError && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
                          {waStatusError}
                        </div>
                      )}

                      {waSetupMode === 'qr' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                          <div className="space-y-2.5 text-xs">
                            <p className="font-black text-sm">{t.waHowToScanTitle}</p>
                            <ol className="list-decimal list-inside space-y-1.5 text-slate-400">
                              <li>{t.waScanStep1}</li>
                              <li>{t.waScanStep2}</li>
                              <li>{t.waScanStep3}</li>
                            </ol>
                          </div>

                          <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-slate-300 min-h-[220px]">
                            {waQrDataUrl ? (
                              <img
                                src={waQrDataUrl}
                                alt="WhatsApp Linked Device QR"
                                className="w-48 h-48 object-contain"
                              />
                            ) : (
                              <div className="text-center text-slate-600 space-y-2">
                                <Loader2 className="animate-spin mx-auto text-emerald-600" size={28} />
                                <p className="text-xs font-bold">
                                  {waLoadingSession ? t.waLoadingQr : t.waWaitingQr}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-slate-400 uppercase">
                              {t.waPhoneLabel}
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={schoolWhatsappNumber}
                                onChange={(e) => setSchoolWhatsappNumber(e.target.value)}
                                placeholder="251915000000"
                                className={`flex-1 px-3 py-2.5 rounded-xl text-xs sm:text-sm border outline-none ${
                                  darkMode
                                    ? "bg-slate-900 border-slate-700 text-white"
                                    : "bg-slate-50 border-slate-300 text-slate-900"
                                }`}
                              />
                              <button
                                type="button"
                                onClick={handleRequestPairingCode}
                                disabled={waLoadingSession}
                                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                              >
                                {waLoadingSession ? t.waWaitShort : t.waGetCode}
                              </button>
                            </div>
                          </div>

                          {waPairingCode && (
                            <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/40 text-center space-y-2">
                              <p className="text-xs text-slate-400">
                                {t.waPairingInstructionsPrefix} <strong>{t.waPairingInstructionsPath}</strong> {t.waPairingInstructionsSuffix}
                              </p>
                              <div className="text-2xl font-black tracking-[0.25em] text-emerald-400 py-2">
                                {waPairingCode}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  <div className="flex justify-end pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowWhatsappSetupModal(false)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                    >
                      <Check size={14} /> {t.waDone}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

{/* ================= RIGHT-SIDE WHATSAPP DISPATCH DRAWER ================= */}
          {showWhatsappDrawer &&
            createPortal(
              <div className="page-modal-backdrop fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md">
                <div
                  className={`page-modal-panel w-full max-w-md h-[100dvh] border-l shadow-2xl flex flex-col justify-between p-3 sm:p-5 overflow-y-auto animate-[attendanceFadeIn_.25s_ease-out] ${
                    darkMode
                      ? "bg-[#0F172A] border-slate-800 text-white"
                      : "bg-white border-slate-200 text-slate-900"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b pb-3 border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <MessageSquare size={18} />
                        </div>
                        <div>
                          <h3 className="text-sm font-black">WhatsApp Auto-Dispatch</h3>
                          <p className="text-[11px] text-slate-400">
                            Sent via school session · {whatsappItems.length} absent student(s)
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowWhatsappDrawer(false)}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="space-y-3">
                      {whatsappItems.map((item) => (
                        <div
                          key={item.studentId}
                          className={`p-3 rounded-xl border space-y-2 ${
                            darkMode
                              ? "bg-slate-900/80 border-slate-800"
                              : "bg-slate-50 border-slate-200"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold">
                                {item.studentName}{" "}
                                <span className="text-slate-400 font-normal">({item.className})</span>
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {item.parentName} · {item.phone || "No phone in DB"}
                              </p>
                            </div>

                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                item.status === 'dispatched'
                                  ? "bg-emerald-500/15 text-emerald-400"
                                  : item.status === 'failed' || item.status === 'no_phone'
                                  ? "bg-rose-500/15 text-rose-400"
                                  : "bg-amber-500/15 text-amber-400"
                              }`}
                            >
                              {item.status === 'dispatched'
                                ? "Sent"
                                : item.status === 'failed'
                                ? item.error || "Failed"
                                : item.status === 'no_phone'
                                ? "Missing Phone"
                                : "Queued"}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-300 bg-black/20 p-2 rounded-lg">
                            {item.message}
                          </p>

                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:underline"
                            >
                              Fallback Link <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowWhatsappDrawer(false)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>,
              document.body
            )}

          {/* ================= STUDENT PROFILE MODAL ================= */}
          {selectedStudentProfile && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm">
              <div className={`w-full max-w-2xl rounded-2xl p-4 sm:p-6 border shadow-2xl space-y-4 max-h-[94dvh] sm:max-h-[85vh] overflow-y-auto animate-[attendanceFadeIn_.25s_ease-out] ${
                darkMode ? 'bg-[#111827] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}>
                <div className="flex items-center justify-between border-b pb-3 border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-full bg-blue-500/10 text-blue-400">
                      <UserCheck size={24} />
                    </div>
                    <div>
                      <h2 className="text-lg font-black">{selectedStudentProfile.first_name} {selectedStudentProfile.last_name}</h2>
                      <p className="text-xs text-slate-400">Admission No: {selectedStudentProfile.admission_number || 'N/A'}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStudentProfile(null)}
                    className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                  >
                    ✕ Close
                  </button>
                </div>

                <div>
                  <h4 className="text-xs uppercase font-bold text-slate-400 mb-3">{t.individualHistory}</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {studentAttendanceHistory.length > 0 ? (
                      studentAttendanceHistory.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-900/50 text-xs">
                          <span className="font-semibold">{formatAttendanceDate(item.attendance_date)}</span>
                          <span className={`px-2 py-0.5 rounded font-bold ${
                            item.status === 'Present' ? 'text-emerald-400 bg-emerald-500/10' :
                            item.status === 'Absent' ? 'text-rose-400 bg-rose-500/10' : 'text-amber-400 bg-amber-500/10'
                          }`}>
                            {item.status}
                          </span>
                          <span className="text-slate-400 italic">{item.remarks || 'No remarks'}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-xs text-slate-500 py-6">{t.noHistory}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= OVERWRITE CONFIRMATION MODAL ================= */}
          {showOverwriteConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm">
              <div className={`w-full max-w-md rounded-2xl p-4 sm:p-6 border shadow-2xl space-y-4 max-h-[94dvh] overflow-y-auto animate-[attendanceFadeIn_.25s_ease-out] ${
                darkMode ? 'bg-[#111827] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-full bg-amber-500/10 text-amber-400">
                    <ShieldAlert size={24} />
                  </div>
                  <h2 className="text-base font-black">{t.overwriteTitle}</h2>
                </div>

                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t.overwriteBody}
                </p>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowOverwriteConfirm(false)}
                    className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    {t.overwriteCancel}
                  </button>
                  <button
                    type="button"
                    onClick={performSave}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {t.overwriteConfirm}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}