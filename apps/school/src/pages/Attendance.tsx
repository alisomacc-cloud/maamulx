import React, { useState, useEffect } from 'react';
import { supabase } from "../lib/supabase";
import { 
  CalendarCheck, Search, Loader2, CheckCircle2, 
  Save, UserCheck, UserX, Building2, Edit3, Eye, BarChart3, Clock, ShieldAlert, Calendar,
  AlertTriangle, TrendingUp, X
} from 'lucide-react';
import { useApp } from '../contexts/appContext';

// Translations Dictionary (Somali, English, Amharic)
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
    overwriteBody: "Taariikhdan iyo fasalkan xog xaadir ah ayaa horey loo keydiyay. Ma hubtaa inaad rewrite-gareynayso xogtii hore?",
    overwriteConfirm: "Haa, dib u keydi",
    overwriteCancel: "Maya, jooji",
    notifyParentsLabel: "U dir ogeysiin waalidka ardayda maqan",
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

export function Attendance() {
  const { darkMode, language, user } = useApp();
  const t = translations[language] || translations["so"];

  const [activeTab, setActiveTab] = useState<'take' | 'view'>('take');
  const [loading, setLoading] = useState(false);
  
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
  
  const [attendanceMap, setAttendanceMap] = useState<{ [key: string]: string }>({});
  const [remarksMap, setRemarksMap] = useState<{ [key: string]: string }>({});
  const [editingMap, setEditingMap] = useState<{ [key: string]: boolean }>({});

  const [reportTimeframe, setReportTimeframe] = useState<'weekly' | 'monthly'>('monthly');
  const [historyRecords, setHistoryRecords] = useState<any[]>([]);
  
  const [selectedStudentProfile, setSelectedStudentProfile] = useState<any | null>(null);
  const [studentAttendanceHistory, setStudentAttendanceHistory] = useState<any[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ---- NEW: holiday check ----
  const [holidayInfo, setHolidayInfo] = useState<{ title: string } | null>(null);

  // ---- NEW: consecutive-absence + monthly % insights ----
  const [consecutiveAbsences, setConsecutiveAbsences] = useState<{ [studentId: string]: number }>({});
  const [monthlyPercent, setMonthlyPercent] = useState<{ [studentId: string]: number }>({});

  // ---- NEW: confirm-before-overwrite ----
  const [hasExistingRecords, setHasExistingRecords] = useState(false);
  const [showOverwriteConfirm, setShowOverwriteConfirm] = useState(false);

  // ---- NEW: notify parents toggle ----
  const [notifyParents, setNotifyParents] = useState(true);

  const isTeacher = user?.role === 'teacher';

  useEffect(() => {
    fetchSchoolSettingsAndInit();
  }, []);

  useEffect(() => {
    if (activeTab === 'take') {
      fetchStudentsAndAttendance();
      checkHoliday();
    } else {
      fetchReportHistory();
    }
  }, [selectedBranch, selectedClass, selectedDate, activeTab, reportTimeframe]);

  const fetchSchoolSettingsAndInit = async () => {
    try {
      const { data: settingsData } = await supabase.from('school_settings').select('*').limit(1).single();
      if (settingsData) {
        setSchoolSettings(settingsData);
        if (settingsData.calendar_type) setCalendarType(settingsData.calendar_type);
        if (settingsData.academic_year) setAcademicYear(settingsData.academic_year);
      }

      const [branchRes, classRes] = await Promise.all([
        supabase.from('school_branches').select('*').order('branch_name', { ascending: true }),
        supabase.from('classes').select('*').order('class_name', { ascending: true })
      ]);

      if (branchRes.data) setBranchesList(branchRes.data);
      if (classRes.data) {
        setClassesList(classRes.data);
        if (isTeacher && user?.id) {
          const teacherClass = classRes.data.find((c: any) => c.teacher_id === user.id || c.assigned_teacher_id === user.id);
          if (teacherClass) setSelectedClass(teacherClass.id);
        }
      }
    } catch (err) {
      console.error("Error fetching school settings or filters:", err);
    }
  };

  // =========================================================
  // NEW: Holiday check against school_calendar
  // (event_type = 'holiday'). Blocks saving and shows a banner.
  // =========================================================
  const checkHoliday = async () => {
    try {
      setHolidayInfo(null);
      if (!user?.school_id) return;

      let query = supabase
        .from('school_calendar')
        .select('title, event_type, school_branch_id')
        .eq('school_id', user.school_id)
        .eq('event_type', 'holiday')
        .eq('event_date', selectedDate);

      const { data, error } = await query;
      if (error) throw error;

      if (data && data.length > 0) {
        // Prefer a branch-specific holiday match, otherwise a
        // school-wide one (school_branch_id null applies to all).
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

  // =========================================================
  // NEW: consecutive absences + this-month attendance % per
  // student, computed from their recent attendance rows plus
  // whatever is currently pending (unsaved) in attendanceMap.
  // =========================================================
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

        // merge in today's pending (unsaved) status if it's not
        // already the top record for selectedDate
        const todaysPending = pendingMap[id];
        const records = history.filter((r) => r.date !== selectedDate);
        if (todaysPending) {
          records.unshift({ date: selectedDate, status: todaysPending });
        } else if (history.find((r) => r.date === selectedDate)) {
          records.unshift(history.find((r) => r.date === selectedDate)!);
        }

        // consecutive absences, counting back from most recent
        let streak = 0;
        for (const r of records) {
          if (r.status === 'Absent') streak++;
          else break;
        }
        consecutive[id] = streak;

        // monthly % = present-equivalent / total marked days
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

      // NEW: remember whether this date/class already has saved
      // records, so Save can ask for confirmation before overwriting.
      setHasExistingRecords(!!(attData && attData.length > 0));

      setAttendanceMap(initialMap);
      setRemarksMap(initialRemarks);
      setEditingMap({});

      // NEW: compute consecutive-absence + monthly % insights
      fetchAttendanceInsights(students, initialMap);
    } catch (err) {
      console.error("Error fetching students/attendance:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReportHistory = async () => {
    try {
      let query = supabase.from('attendance').select('*, students(first_name, last_name, admission_number), classes(class_name)');
      
      if (selectedClass !== 'all') {
        query = query.eq('class_id', selectedClass);
      }

      // NEW: reportTimeframe now actually narrows the date range
      const today = new Date();
      let fromDate: string;
      if (reportTimeframe === 'weekly') {
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        fromDate = weekAgo.toISOString().split('T')[0];
      } else {
        fromDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
      }
      query = query.gte('attendance_date', fromDate);

      const { data } = await query.order('attendance_date', { ascending: false }).limit(150);
      if (data) setHistoryRecords(data);
    } catch (err) {
      console.error("Error fetching report history:", err);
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

  // =========================================================
  // NEW: parent notifications (in-app, via notifications table)
  // for every student marked Absent in this save.
  // =========================================================
  const notifyParentsOfAbsence = async (absentStudents: any[]) => {
    if (absentStudents.length === 0) return;

    try {
      const parentIds = absentStudents.map((s) => s.parent_id).filter(Boolean);
      if (parentIds.length === 0) return;

      const { data: parentRows, error: parentErr } = await supabase
        .from('parents')
        .select('id, user_id, full_name')
        .in('id', parentIds);

      if (parentErr) throw parentErr;

      const parentByStudentParentId: { [key: string]: any } = {};
      (parentRows || []).forEach((p: any) => {
        parentByStudentParentId[p.id] = p;
      });

      const notificationRows = absentStudents
        .map((student) => {
          const parent = parentByStudentParentId[student.parent_id];
          if (!parent || !parent.user_id) return null;

          return {
            user_id: parent.user_id,
            title: language === 'so' ? 'Ogeysiin Maqnaansho' : language === 'am' ? 'የመቅረት ማሳወቂያ' : 'Absence Notice',
            message:
              language === 'so'
                ? `Ardaygaaga ${student.first_name} ${student.last_name} ayaa maqnaa maanta (${selectedDate}).`
                : language === 'am'
                ? `ልጅዎ ${student.first_name} ${student.last_name} ዛሬ (${selectedDate}) አልተገኙም።`
                : `Your child ${student.first_name} ${student.last_name} was marked absent today (${selectedDate}).`,
            category: 'attendance',
            priority: (consecutiveAbsences[student.id] || 0) >= 2 ? 'high' : 'normal',
            school_id: student.school_id || user?.school_id || null,
            school_branch_id: student.school_branch_id || null,
            entity_type: 'student',
            entity_id: student.id,
            source: 'school',
          };
        })
        .filter(Boolean);

      if (notificationRows.length > 0) {
        const { error: notifErr } = await supabase.from('notifications').insert(notificationRows);
        if (notifErr) throw notifErr;
      }
    } catch (err) {
      // Notifications are a bonus, not critical — log but don't
      // block the attendance save itself on failure.
      console.error("Error sending parent notifications:", err);
    }
  };

  // =========================================================
  // NEW: audit log entry for the bulk attendance save, using the
  // existing audit_logs table (no schema change needed).
  // =========================================================
  const logAttendanceAudit = async (records: any[]) => {
    try {
      const counts = records.reduce((acc: any, r: any) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
      }, {});

      await supabase.from('audit_logs').insert({
        user_id: user?.id || null,
        action: 'attendance_bulk_save',
        table_name: 'attendance',
        record_id: selectedClass !== 'all' ? selectedClass : selectedDate,
        school_id: user?.school_id || null,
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

      // NEW: audit log (best-effort, doesn't block success feedback)
      logAttendanceAudit(records);

      // NEW: parent notifications for absentees (best-effort)
      if (notifyParents) {
        const absentStudents = studentsList.filter(
          (s) => (attendanceMap[s.id] || 'Present') === 'Absent'
        );
        notifyParentsOfAbsence(absentStudents);
      }

      setFeedbackMessage({ type: 'success', text: t.successSave });
      setHasExistingRecords(true);
      setTimeout(() => setFeedbackMessage(null), 5000);

      // refresh insights after save so streak/percent reflect it
      fetchAttendanceInsights(studentsList, attendanceMap);
    } catch (err: any) {
      console.error("Error saving attendance:", err);
      setFeedbackMessage({ type: 'error', text: err.message || "Failed to save attendance." });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAttendance = () => {
    // NEW: block saving on a school holiday
    if (holidayInfo) {
      setFeedbackMessage({
        type: 'error',
        text: `${t.holidayWarning}: ${holidayInfo.title}`,
      });
      return;
    }

    // NEW: confirm before overwriting an existing saved day
    if (hasExistingRecords) {
      setShowOverwriteConfirm(true);
      return;
    }

    performSave();
  };

  const filteredClassesList = selectedBranch === "all" 
    ? classesList 
    : classesList.filter(cls => !cls.school_branch_id || cls.school_branch_id === selectedBranch);

  const filteredStudents = studentsList.filter(s => {
    const fullName = `${s.first_name || ''} ${s.last_name || ''}`.toLowerCase();
    const admNo = (s.admission_number || '').toLowerCase();
    const query = searchTerm.toLowerCase();
    const currentStatus = attendanceMap[s.id] || 'Present';
    
    return (fullName.includes(query) || admNo.includes(query)) && 
           (statusFilter === 'all' || currentStatus.toLowerCase() === statusFilter.toLowerCase());
  });

  const presentCount = Object.values(attendanceMap).filter(status => status === 'Present').length;
  const absentCount = Object.values(attendanceMap).filter(status => status === 'Absent').length;
  const lateCount = Object.values(attendanceMap).filter(status => status === 'Late').length;
  const excusedCount = Object.values(attendanceMap).filter(status => status === 'Excused').length;

  const cardClassName = `relative rounded-2xl p-4 sm:p-6 shadow-2xl transition-all duration-300 backdrop-blur-md overflow-hidden ${
    darkMode 
      ? 'bg-[#111827]/90 border border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,0.15)]' 
      : 'bg-white/95 border border-blue-500/20 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]'
  }`;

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
      
   <div className={`p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
        }`}>
      <div className="relative z-10 space-y-6 max-w-7xl mx-auto">
        
        {/* Header Title & TABS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                                <div className={`h-12 w-12 flex shrink-0 items-center justify-center rounded-2xl ${darkMode ? 'bg-blue-500/15 text-blue-300 border border-blue-400/20' : 'bg-blue-50/800 text-blue-700 border border-blue-200'}`}>
                                  <CalendarCheck size={25} />
              </div> <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {t.title}
                </h1>

                  <p className={`text-xs md:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {t.subtitle}
            </p>
              </div>
          </div>

          {/* TABS SWITCHER */}
          <div className={`flex items-center p-1 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-200 border-slate-300'}`}>
            <button
              onClick={() => setActiveTab('take')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === 'take' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              <CalendarCheck size={16} /> {t.takeAttendanceTab}
            </button>
            <button
              onClick={() => setActiveTab('view')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === 'view' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 size={16} /> {t.viewReportsTab}
            </button>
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

        {/* NEW: holiday banner */}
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
            {/* ================= SCHOOL SETTINGS & CALENDAR INTEGRATED SECTION ================= */}
           <div className={`p-4 rounded-2xl border bg-blue-600 border-blue-500/30 flex flex-col lg:flex-row items-center justify-between gap-4`}>
           <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-white text-blue-600 shadow-lg">
                  <Calendar size={22} />
                </div>
                <div>
  <h3 className="text-sm font-black tracking-wide uppercase text-white">School Settings Calendar Integration</h3>
  <p className="text-xs text-white">Mode: <span className="font-bold text-white uppercase">{calendarType === 'ETH' ? 'Ethiopian Calendar (ETH)' : 'Gregorian Calendar (GR)'}</span></p>
</div>
              </div>

              {/* 3-PART SELECTOR CARDS EMBEDDED DIRECTLY OVER TABLE */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
                
                {/* 1. Academic Year from School Setting */}
                <div className={`px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">1. Academic Year</span>
                  <input
                    type="text"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full bg-transparent font-black text-xs sm:text-sm outline-none text-White mt-0.5"
                    placeholder="2026"
                  />
                </div>

                {/* 2 & 3. Month & Day Selector Cards */}
                {calendarType === 'ETH' ? (
                  <>
                    <div className={`px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-slate-200'}`}>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">2. Ethiopian Month</span>
                      <select 
                        value={ethMonth}
                        onChange={(e) => setEthMonth(e.target.value)}
                        className="w-full bg-transparent font-bold text-xs sm:text-sm outline-none cursor-pointer text-inherit mt-0.5"
                      >
                        {ethiopianMonths.map((m) => (
                          <option key={m.name} value={m.name} className="bg-slate-900 text-white">{m.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className={`px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-slate-200'}`}>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">3. Day Selector</span>
                      <select 
                        value={ethDay}
                        onChange={(e) => setEthDay(Number(e.target.value))}
                        className="w-full bg-transparent font-bold text-xs sm:text-sm outline-none cursor-pointer text-inherit mt-0.5"
                      >
                        {Array.from({ length: ethMonth === 'Pagume' ? 5 : 30 }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d} className="bg-slate-900 text-white">Day {d}</option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <div className="sm:col-span-2 px-3 py-2 rounded-xl border bg-slate-900/80 border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">2 & 3. Gregorian Date Selector</span>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full bg-transparent font-bold text-xs sm:text-sm outline-none text-white cursor-pointer mt-0.5"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Filters & Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              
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
                    <option value="all">🏢 {t.allBranches}</option>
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
                  {!isTeacher && <option value="all">🌐 {t.allClasses}</option>}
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

            {/* Sub-stats cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
                <button onClick={handleSaveAttendance} disabled={saving} className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-1.5 rounded-lg transition shadow-md">
                  {saving ? <Loader2 className="animate-spin inline" size={14} /> : <Save size={14} className="inline mr-1" />} {t.saveAttendance}
                </button>
              </div>
            </div>

            {/* Search and Bulk actions */}
            <div className={`${cardClassName} flex flex-col lg:flex-row items-center justify-between gap-4`}>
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

              <div className="flex items-center gap-3 flex-wrap justify-center">
                {/* NEW: notify-parents toggle */}
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={notifyParents}
                    onChange={(e) => setNotifyParents(e.target.checked)}
                    className="accent-blue-600 w-4 h-4 cursor-pointer"
                  />
                  {t.notifyParentsLabel}
                </label>

                <button onClick={() => handleMarkAll('Present')} className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold transition cursor-pointer">
                  {t.markAllPresent}
                </button>
                <button onClick={() => handleMarkAll('Absent')} className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold transition cursor-pointer">
                  {t.markAllAbsent}
                </button>
              </div>
            </div>

            {/* Students Table */}
            <div className={cardClassName}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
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
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <Loader2 className="animate-spin inline mr-2 text-blue-500" size={20} /> {t.loadingStudents}
                        </td>
                      </tr>
                    ) : filteredStudents.length > 0 ? (
                      filteredStudents.map((student) => {
                        const currentStatus = attendanceMap[student.id] || 'Present';
                        const isEditing = editingMap[student.id];
                        const streak = consecutiveAbsences[student.id] || 0;
                        const percent = monthlyPercent[student.id];

                        return (
                          <tr key={student.id} className="hover:bg-blue-500/5 transition">
                            <td className="py-3 px-4 font-medium">{student.admission_number || 'N/A'}</td>
                            <td className="py-3 px-4 font-bold">
                              <div className="flex flex-col gap-1">
                                <button 
                                  onClick={() => fetchStudentProfileHistory(student)}
                                  className="text-blue-400 hover:underline flex items-center gap-1.5 text-left cursor-pointer"
                                >
                                  {`${student.first_name || ''} ${student.last_name || ''}`}
                                  <Eye size={14} className="opacity-60" />
                                </button>

                                {/* NEW: consecutive-absence badge */}
                                {streak >= 3 && (
                                  <span className="inline-flex items-center gap-1 w-fit px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                    <AlertTriangle size={11} /> {streak} {t.consecutiveAbsent}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-slate-400">{student.class_name || 'N/A'}</td>

                            {/* NEW: monthly attendance % */}
                            <td className="py-3 px-4 text-center">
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

                            <td className="py-3 px-4 text-center">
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
                                    <button onClick={() => toggleEdit(student.id)} className="p-1 rounded border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer">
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
                      <tr><td colSpan={5} className="py-12 text-center text-slate-400">No students found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ================= TAB 2: VIEW & REPORTS ================= */}
        {activeTab === 'view' && (
          <div className="space-y-6">
            <div className={`${cardClassName} flex items-center justify-between`}>
              <h3 className="text-lg font-bold">Attendance Reports & History</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setReportTimeframe('weekly')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    reportTimeframe === 'weekly' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {t.weeklyFilter}
                </button>
                <button
                  onClick={() => setReportTimeframe('monthly')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    reportTimeframe === 'monthly' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {t.monthlyFilter}
                </button>
              </div>
            </div>

            <div className={cardClassName}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-xs uppercase tracking-wider ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-300 text-slate-700'}`}>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Class</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y text-xs sm:text-sm ${darkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
                    {historyRecords.length > 0 ? (
                      historyRecords.map((rec) => (
                        <tr key={rec.id} className="hover:bg-blue-500/5 transition">
                          <td className="py-3 px-4 font-medium">{rec.attendance_date}</td>
                          <td className="py-3 px-4 font-bold">
                            {rec.students ? `${rec.students.first_name} ${rec.students.last_name}` : 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-slate-400">{rec.classes?.class_name || 'N/A'}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                              rec.status === 'Present' ? 'bg-emerald-500/10 text-emerald-400' :
                              rec.status === 'Absent' ? 'bg-rose-500/10 text-rose-400' :
                              'bg-amber-500/10 text-amber-400'
                            }`}>
                              {rec.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-400 italic">{rec.remarks || '-'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={5} className="py-12 text-center text-slate-400">No report records found for this timeframe.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= STUDENT PROFILE MODAL ================= */}
        {selectedStudentProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
            <div className={`w-full max-w-2xl rounded-2xl p-6 border shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto ${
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
                  onClick={() => setSelectedStudentProfile(null)}
                  className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <div>
                <h4 className="text-xs uppercase font-bold text-slate-400 mb-3">Individual Attendance History</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {studentAttendanceHistory.length > 0 ? (
                    studentAttendanceHistory.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-900/50 text-xs">
                        <span className="font-semibold">{item.attendance_date}</span>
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
                    <p className="text-center text-xs text-slate-500 py-6">No historical records available for this student.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= NEW: OVERWRITE CONFIRMATION MODAL ================= */}
        {showOverwriteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className={`w-full max-w-md rounded-2xl p-6 border shadow-2xl space-y-4 ${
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
                  onClick={() => setShowOverwriteConfirm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-bold hover:bg-slate-800 cursor-pointer"
                >
                  {t.overwriteCancel}
                </button>
                <button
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