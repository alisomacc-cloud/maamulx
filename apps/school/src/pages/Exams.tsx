import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from "../lib/supabase";
import { 
  FileSpreadsheet, PlusCircle, Search, Edit3, Trash2, Loader2, 
  Award, Calendar, BookOpen, X, ShieldCheck, CheckCircle2, 
  Download, Printer, Filter, ChevronRight, BarChart3, 
  Send, Sparkles, MoreVertical, Eye, Lock, Unlock, Clock, Image as ImageIcon, Inbox, AlertTriangle
} from 'lucide-react';
import { useApp } from '../contexts/appContext';

// Multi-language Dictionary (Somali, English, Amharic)
const translations = {
  so: {
    title: "Maamulka Imtixaanada (Owner / Manager)",
    subtitle: "Kormeerka guud, dejinta waqtiyada xidhitaanka, iyo ansixinta natiijooyinka ardayda",
    searchPlaceholder: "Ku raadi magaca imtixaanka, maadada, macallinka...",
    addExam: "Imtixaan Cusub Abuur",
    totalExams: "Wadarta Imtixaanada",
    upcomingExams: "Imtixaanada Soo Socda",
    activeExams: "Imtixaanada Furan",
    completedExams: "Imtixaanada Xidhan",
    publishedResults: "Natiijooyinka La Daabacay",
    avgPassRate: "Celceliska Gudubka",
    examName: "Magaca Imtixaanka",
    subject: "Maadada",
    class: "Fasalka",
    teacher: "Macallinka",
    examDate: "Taariikhda",
    duration: "Muddada",
    students: "Ardayda",
    status: "Xaaladda",
    resultsPublished: "Natiijo La Daabacay",
    actions: "Ficillada",
    save: "Keydso",
    cancel: "Jooji",
    active: "Furan",
    completed: "Xidhan",
    upcoming: "Soo Socda",
    modalTitle: "Diiwaangelinta Imtixaan Cusub (Manager Panel)",
    deleteConfirm: "Ma hubtaa inaad tirtirto imtixaankan?",
    successAdd: "Imtixaanka si guul leh ayaa loo abuuray!",
    successUpdate: "Xogta imtixaanka waa la cusboonaysiiyey!",
    successDelete: "Imtixaanka waa la tirtiray!",
    filtersTitle: "Sifeeyayaasha Horumarsan (Advanced Sorting)",
    resetFilters: "Masax Sifeeyayaasha",
    exportMenu: "Dhoofinta Xogta (Export)",
    viewDetails: "Eeg Faahfaahinta",
    publish: "Daabac Natiijada",
    close: "Xidh",
    tabExams: "1 Liiska Imtixaanada",
    tabDeadlines: "2 Waqtiyada & Deadlines",
    tabApprovals: "3 Ansixinta & Warqadaha Imtixaanka",
    tabReports: "4 Warbixinta & Daabacaadda",
    grade: "Darajada",
    noDataTitle: "Weli xog lama helin",
    noDataDesc: "Isku day inaad bedesho sifeeyayaasha ama guji 'Imtixaan Cusub Abuur'."
  },
  en: {
    title: "Exam Management (Owner / Manager)",
    subtitle: "Global oversight, submission deadlines control, grading approvals, and printing",
    searchPlaceholder: "Search by exam name, subject, teacher...",
    addExam: "Create New Exam",
    totalExams: "Total Exams",
    upcomingExams: "Upcoming Exams",
    activeExams: "Active Exams",
    completedExams: "Completed Exams",
    publishedResults: "Published Results",
    avgPassRate: "Avg Pass Rate",
    examName: "Exam Name",
    subject: "Subject",
    class: "Class",
    teacher: "Teacher",
    examDate: "Exam Date",
    duration: "Duration",
    students: "Students",
    status: "Status",
    resultsPublished: "Results Published",
    actions: "Actions",
    save: "Save",
    cancel: "Cancel",
    active: "Active",
    completed: "Completed",
    upcoming: "Upcoming",
    modalTitle: "Register New Exam (Manager Panel)",
    deleteConfirm: "Are you sure you want to delete this exam?",
    successAdd: "Exam created successfully!",
    successUpdate: "Exam details updated!",
    successDelete: "Exam deleted successfully!",
    filtersTitle: "Advanced Sorting & Filters",
    resetFilters: "Reset Filters",
    exportMenu: "Export Options",
    viewDetails: "View Details",
    publish: "Publish Results",
    close: "Close",
    tabExams: "1 Examinations List",
    tabDeadlines: "2 Deadlines & Windows",
    tabApprovals: "3 Approvals & Exam Papers",
    tabReports: "4 Reports & Printing",
    grade: "Grade",
    noDataTitle: "No records found",
    noDataDesc: "Try adjusting your filters or click 'Create New Exam' to get started."
  },
  am: {
    title: "የፈተና አስተዳደር (Owner / Manager)",
    subtitle: "አጠቃላይ ቁጥጥር፣ የጊዜ ገደቦች አስተዳደር እና ውጤቶችን ማጽደቅ",
    searchPlaceholder: "በፈተና ስም፣ ርዕስ፣ አስተማሪ ይፈልጉ...",
    addExam: "አዲስ ፈተና ፍጠር",
    totalExams: "ጠቅላላ ፈተናዎች",
    upcomingExams: "መጪ ፈተናዎች",
    activeExams: "ንቁ ፈተናዎች",
    completedExams: "የተጠናቀቁ ፈተናዎች",
    publishedResults: "የታተሙ ውጤቶች",
    avgPassRate: "አማካይ የማለፊያ መጠን",
    examName: "የፈተና ስም",
    subject: "ርዕስ / Subject",
    class: "ክፍል",
    teacher: "አስተማሪ",
    examDate: "የፈተና ቀን",
    duration: "ቆይታ",
    students: "ተማሪዎች",
    status: "ሁኔታ",
    resultsPublished: "ውጤቶች ታትመዋል",
    actions: "ድርጊቶች",
    save: "አስቀምጥ",
    cancel: "ሰርዝ",
    active: "ንቁ",
    completed: "ተጠናቀቀ",
    upcoming: "መጪ",
    modalTitle: "አዲስ ፈተና መመዝገቢያ",
    deleteConfirm: "ይህን ፈተና መሰረዝ እርግጠኛ ነዎት?",
    successAdd: "ፈተናው በተሳካ ሁኔታ ተፈጥሯል!",
    successUpdate: "የፈተናው መረጃ ተዘምኗል!",
    successDelete: "ፈተናው ተሰርዟል!",
    filtersTitle: "የላቀ ማጣሪያዎች",
    resetFilters: "ማጣሪያዎችን ዳግም አስጀምር",
    exportMenu: "መረጃ ማውጫ (Export)",
    viewDetails: "ዝርዝር ይመልከቱ",
    publish: "ውጤቶችን አትም",
    close: "ዝጋ",
    tabExams: "1 የፈተናዎች ዝርዝር",
    tabDeadlines: "2 የጊዜ ገደቦች",
    tabApprovals: "3 ማጽደቅ እና የፈተና ወረቀቶች",
    tabReports: "4 ሪፖርቶች እና ህትመት",
    grade: "ደረጃ",
    noDataTitle: "ምንም መረጃ አልተገኘም",
    noDataDesc: "ማጣሪያዎችዎን ያስተካክሉ ወይም 'አዲስ ፈተና ፍጠር' የሚለውን ይጫኑ።"
  }
};

export function Exams() {
  const { darkMode, language } = useApp();
  const t = translations[language] || translations["so"];

  const [loading, setLoading] = useState(true);
  const [examsList, setExamsList] = useState<any[]>([]);
  const [activeMainTab, setActiveMainTab] = useState("exams");

  // Selection states (Top-down Sorting & Filtering)
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("2025-2026");
  const [selectedTerm, setSelectedTerm] = useState("Term 1");
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedTeacher, setSelectedTeacher] = useState("all");

  // Deadline / Exam Window Control State
  const [examDeadline, setExamDeadline] = useState("2026-06-30T23:59");
  const [isSubmissionLocked, setIsSubmissionLocked] = useState(false);

  // Advanced Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Modals & Panels
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<any | null>(null);
  const [activeDetailExam, setActiveDetailExam] = useState<any | null>(null);
  const [previewPaperUrl, setPreviewPaperUrl] = useState<string | null>(null);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Form State matched with database schema (exams table)
  const [formData, setFormData] = useState({
    exam_name: "",
    exam_type: "Mid-Term",
    exam_date: "",
    academic_year: "2025-2026",
    term: "Term 1",
    grade: "Grade 10",
    class_name: "Section A",
    subject: "Mathematics",
    teacher: "Mr. Ahmed",
    duration: "2 Hours",
    room: "Hall A",
    max_marks: 100,
    passing_marks: 50,
    instructions: "",
    description: "",
    status: "active",
    results_published: false,
    exam_paper_url: "" 
  });

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('exams')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setExamsList(data);
    } catch (err) {
      console.error("Error fetching exams from Supabase:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmissionLocked) {
      alert("Waqtiga imtixaanada gelintooda waa xidhan yahay (Locked)!");
      return;
    }
    try {
      const payload = {
        ...formData,
        exam_date: formData.exam_date ? formData.exam_date : null
      };

      if (editingExam) {
        const { error } = await supabase.from('exams').update(payload).eq('id', editingExam.id);
        if (error) throw error;
        setSuccessMessage(t.successUpdate);
      } else {
        const { error } = await supabase.from('exams').insert([payload]);
        if (error) throw error;
        setSuccessMessage(t.successAdd);
      }
      setIsModalOpen(false);
      setEditingExam(null);
      fetchExams();
      setTimeout(() => setSuccessMessage(""), 3500);
    } catch (err) {
      console.error("Error saving exam:", err);
    }
  };

  const handleEdit = (exam: any) => {
    setEditingExam(exam);
    setFormData({
      exam_name: exam.exam_name || "",
      exam_type: exam.exam_type || "Mid-Term",
      exam_date: exam.exam_date || "",
      academic_year: exam.academic_year || "2025-2026",
      term: exam.term || "Term 1",
      grade: exam.grade || "Grade 10",
      class_name: exam.class_name || "Section A",
      subject: exam.subject || "Mathematics",
      teacher: exam.teacher || "Mr. Ahmed",
      duration: exam.duration || "2 Hours",
      room: exam.room || "Hall A",
      max_marks: exam.max_marks || 100,
      passing_marks: exam.passing_marks || 50,
      instructions: exam.instructions || "",
      description: exam.description || "",
      status: exam.status || "active",
      results_published: exam.results_published || false,
      exam_paper_url: exam.exam_paper_url || ""
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm(t.deleteConfirm)) {
      try {
        const { error } = await supabase.from('exams').delete().eq('id', id);
        if (error) throw error;
        setSuccessMessage(t.successDelete);
        fetchExams();
        setTimeout(() => setSuccessMessage(""), 3500);
      } catch (err) {
        console.error("Error deleting exam:", err);
      }
    }
  };

  const filteredExams = useMemo(() => {
    return examsList.filter(e => {
      const matchesSearch = e.exam_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            e.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            e.teacher?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesYear = !selectedAcademicYear || e.academic_year === selectedAcademicYear;
      const matchesTerm = !selectedTerm || e.term === selectedTerm;
      const matchesClass = selectedClass === 'all' || e.grade === selectedClass;
      const matchesSubject = selectedSubject === 'all' || e.subject === selectedSubject;
      const matchesTeacher = selectedTeacher === 'all' || e.teacher === selectedTeacher;
      const matchesStatus = filterStatus === 'all' || e.status === filterStatus;

      return matchesSearch && matchesYear && matchesTerm && matchesClass && matchesSubject && matchesTeacher && matchesStatus;
    });
  }, [examsList, searchTerm, selectedAcademicYear, selectedTerm, selectedClass, selectedSubject, selectedTeacher, filterStatus]);

  const totalExamsCount = examsList.length;
  const upcomingCount = examsList.filter(e => e.status === 'upcoming').length;
  const activeCount = examsList.filter(e => e.status === 'active').length;
  const completedCount = examsList.filter(e => e.status === 'completed').length;
  const publishedCount = examsList.filter(e => e.results_published).length;
  const avgPassRate = "88.4%";

  const cardClassName = `relative rounded-2xl p-4 sm:p-6 shadow-2xl transition-all duration-300 backdrop-blur-xl overflow-hidden ${
    darkMode 
      ? 'bg-[#111827]/80 border border-blue-500/20 shadow-[0_0_30px_-5px_rgba(59,130,246,0.12)]' 
      : 'bg-white/90 border border-blue-500/15 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.06)]'
  }`;

  return (
    <div
      className={`relative min-h-screen p-4 sm:p-6 md:p-8 space-y-6 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* Background Ambient Layers */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <div
            className="absolute rounded-full filter blur-[24px] animate-pulse"
            style={{
              bottom: '-720px', left: '-150px', width: '750px', height: '750px',
              background: 'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
              boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'
            }}
          />
        )}
      </div>

      <div className="relative z-10 space-y-6 max-w-7xl mx-auto">
        
        {/* HEADER & GLOBAL CONTROLS */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>MaamulX ERP</span>
            <ChevronRight size={14} />
            <span>Management Panel</span>
            <ChevronRight size={14} />
            <span className="text-blue-400 font-semibold">Examinations Oversight</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight flex items-center gap-2">
                <FileSpreadsheet className="text-blue-500" size={32} /> {t.title}
              </h1>
              <p className={`text-xs md:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {t.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                onClick={() => {
                  if (isSubmissionLocked) {
                    alert("Nidaamku waa xidhan yahay (Locked). Lama abuuri karo imtixaan cusub hadda.");
                    return;
                  }
                  setEditingExam(null);
                  setFormData({
                    exam_name: "", exam_type: "Mid-Term", exam_date: "",
                    academic_year: selectedAcademicYear, term: selectedTerm, grade: "Grade 10", class_name: "Section A", subject: "Mathematics",
                    teacher: "Mr. Ahmed", duration: "2 Hours", room: "Hall A", max_marks: 100, passing_marks: 50,
                    instructions: "", description: "", status: "active", results_published: false, exam_paper_url: ""
                  });
                  setIsModalOpen(true);
                }}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/30 transition cursor-pointer"
              >
                <PlusCircle size={18} /> {t.addExam}
              </button>
            </div>
          </div>
        </div>

        {/* TOP-DOWN SORTING CONTROLS */}
        <div className={`${cardClassName} space-y-4 border border-blue-500/30`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-2 text-blue-400">
              <Filter size={16} /> {t.filtersTitle}
            </h3>
            <button
              onClick={() => {
                setSelectedAcademicYear("2025-2026");
                setSelectedTerm("Term 1");
                setSelectedClass("all");
                setSelectedSubject("all");
                setSelectedTeacher("all");
                setSearchTerm("");
                setFilterStatus("all");
              }}
              className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
            >
              {t.resetFilters}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Academic Year</label>
              <select
                value={selectedAcademicYear}
                onChange={(e) => setSelectedAcademicYear(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border outline-none cursor-pointer ${
                  darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <option value="2025-2026">2025-2026</option>
                <option value="2024-2025">2024-2025</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Term / Semester</label>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border outline-none cursor-pointer ${
                  darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Class / Grade</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border outline-none cursor-pointer ${
                  darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <option value="all">All Classes</option>
                <option value="Grade 9">Grade 9</option>
                <option value="Grade 10">Grade 10</option>
                <option value="Grade 11">Grade 11</option>
                <option value="Grade 12">Grade 12</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Subject</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border outline-none cursor-pointer ${
                  darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <option value="all">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="English">English</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Specific Teacher</label>
              <select
                value={selectedTeacher}
                onChange={(e) => setSelectedTeacher(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border outline-none cursor-pointer ${
                  darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <option value="all">All Teachers</option>
                <option value="Mr. Ahmed">Mr. Ahmed</option>
                <option value="Mr. Ali">Mr. Ali</option>
                <option value="Mrs. Fartuun">Mrs. Fartuun</option>
              </select>
            </div>
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div className="flex items-center gap-2 border-b border-slate-700/50 pb-3 overflow-x-auto">
          {[
            { id: "exams", label: t.tabExams },
            { id: "deadlines", label: t.tabDeadlines },
            { id: "approvals", label: t.tabApprovals },
            { id: "reports", label: t.tabReports }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveMainTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                activeMainTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Success Banner Alert */}
        {successMessage && (
          <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs sm:text-sm font-semibold">
            <CheckCircle2 size={18} /> {successMessage}
          </div>
        )}

        {/* TAB 1: EXAMINATIONS LIST */}
        {activeMainTab === 'exams' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <div className={cardClassName}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.totalExams}</p>
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400"><Award size={18} /></div>
                </div>
                <h3 className="text-2xl font-black mt-2">{loading ? <Loader2 className="animate-spin" size={20} /> : totalExamsCount}</h3>
              </div>
              <div className={cardClassName}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.upcomingExams}</p>
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400"><Calendar size={18} /></div>
                </div>
                <h3 className="text-2xl font-black mt-2">{loading ? <Loader2 className="animate-spin" size={20} /> : upcomingCount}</h3>
              </div>
              <div className={cardClassName}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.activeExams}</p>
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400"><ShieldCheck size={18} /></div>
                </div>
                <h3 className="text-2xl font-black mt-2">{loading ? <Loader2 className="animate-spin" size={20} /> : activeCount}</h3>
              </div>
              <div className={cardClassName}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.completedExams}</p>
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400"><CheckCircle2 size={18} /></div>
                </div>
                <h3 className="text-2xl font-black mt-2">{loading ? <Loader2 className="animate-spin" size={20} /> : completedCount}</h3>
              </div>
              <div className={cardClassName}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.publishedResults}</p>
                  <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400"><Send size={18} /></div>
                </div>
                <h3 className="text-2xl font-black mt-2">{loading ? <Loader2 className="animate-spin" size={20} /> : publishedCount}</h3>
              </div>
              <div className={cardClassName}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.avgPassRate}</p>
                  <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400"><BarChart3 size={18} /></div>
                </div>
                <h3 className="text-2xl font-black mt-2">{avgPassRate}</h3>
              </div>
            </div>

            <div className={cardClassName}>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border w-full sm:w-80 ${darkMode ? 'bg-[#1F2937] border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <Search size={16} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-transparent outline-none text-xs sm:text-sm text-slate-200 placeholder-slate-500"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => alert("Printing filtered examinations list...")}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <Printer size={16} /> Print List
                  </button>
                  <button
                    onClick={() => alert("Exporting data to Excel / CSV...")}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-semibold cursor-pointer"
                  >
                    <Download size={16} /> Export
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto min-h-[300px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-xs uppercase tracking-wider ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                      <th className="py-3 px-4">
                        <input 
                          type="checkbox" 
                          onChange={(e) => {
                            if (e.target.checked) setSelectedRows(filteredExams.map(ex => ex.id));
                            else setSelectedRows([]);
                          }}
                          className="rounded accent-blue-600 cursor-pointer"
                        />
                      </th>
                      <th className="py-3 px-4">{t.examName}</th>
                      <th className="py-3 px-4">{t.subject}</th>
                      <th className="py-3 px-4">{t.class}</th>
                      <th className="py-3 px-4">{t.teacher}</th>
                      <th className="py-3 px-4">Term & Year</th>
                      <th className="py-3 px-4">Warqadda Imtixaanka</th>
                      <th className="py-3 px-4">{t.status}</th>
                      <th className="py-3 px-4 text-right">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-xs sm:text-sm">
                    {loading ? (
                      <tr>
                        <td colSpan={9} className="py-16 text-center text-slate-400">
                          <Loader2 className="animate-spin inline mr-2 text-blue-500" size={24} /> Loading Database...
                        </td>
                      </tr>
                    ) : filteredExams.length > 0 ? (
                      filteredExams.map((exam) => (
                        <tr key={exam.id} className="hover:bg-blue-500/5 transition group">
                          <td className="py-3 px-4">
                            <input 
                              type="checkbox" 
                              checked={selectedRows.includes(exam.id)}
                              onChange={() => {
                                setSelectedRows(prev => prev.includes(exam.id) ? prev.filter(id => id !== exam.id) : [...prev, exam.id]);
                              }}
                              className="rounded accent-blue-600 cursor-pointer"
                            />
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-200 cursor-pointer hover:text-blue-400" onClick={() => setActiveDetailExam(exam)}>
                            {exam.exam_name}
                          </td>
                          <td className="py-3 px-4 text-slate-300">{exam.subject}</td>
                          <td className="py-3 px-4 text-slate-300">{exam.grade} - {exam.class_name || 'Sec A'}</td>
                          <td className="py-3 px-4 text-slate-300">{exam.teacher}</td>
                          <td className="py-3 px-4 text-slate-300">{exam.term || 'Term 1'} ({exam.academic_year || '2025-2026'})</td>
                          <td className="py-3 px-4">
                            {exam.exam_paper_url ? (
                              <button 
                                onClick={() => setPreviewPaperUrl(exam.exam_paper_url)}
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 text-xs font-semibold cursor-pointer"
                              >
                                <ImageIcon size={14} /> View Paper
                              </button>
                            ) : (
                              <span className="text-slate-500 text-xs italic">No Paper Attached</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                              exam.status === 'active' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : exam.status === 'upcoming'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                            }`}>
                              {exam.status === 'active' ? t.active : exam.status === 'upcoming' ? t.upcoming : t.completed}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right relative">
                            <div className="inline-block text-left">
                              <button
                                onClick={() => setOpenMenuId(openMenuId === exam.id ? null : exam.id)}
                                className="p-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/25 text-blue-400 transition cursor-pointer"
                              >
                                <MoreVertical size={16} />
                              </button>

                              {openMenuId === exam.id && (
                                <div className={`absolute right-0 mt-2 w-48 rounded-2xl shadow-2xl border z-30 py-2 backdrop-blur-xl ${
                                  darkMode ? 'bg-[#1F2937]/95 border-slate-700 text-white' : 'bg-white/95 border-slate-200 text-slate-800'
                                }`}>
                                  <button
                                    onClick={() => { setActiveDetailExam(exam); setOpenMenuId(null); }}
                                    className="w-full text-left px-4 py-2 text-xs font-semibold flex items-center gap-2 hover:bg-blue-500/15 hover:text-blue-400 transition"
                                  >
                                    <Eye size={14} className="text-indigo-400" /> {t.viewDetails}
                                  </button>
                                  <button
                                    onClick={() => { handleEdit(exam); setOpenMenuId(null); }}
                                    className="w-full text-left px-4 py-2 text-xs font-semibold flex items-center gap-2 hover:bg-blue-500/15 hover:text-blue-400 transition"
                                  >
                                    <Edit3 size={14} className="text-blue-400" /> Edit Exam
                                  </button>
                                  <div className="my-1 border-t border-slate-700/50"></div>
                                  <button
                                    onClick={() => { handleDelete(exam.id); setOpenMenuId(null); }}
                                    className="w-full text-left px-4 py-2 text-xs font-semibold flex items-center gap-2 text-rose-400 hover:bg-rose-500/15 transition"
                                  >
                                    <Trash2 size={14} /> Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} className="py-16 text-center">
                          <div className="flex flex-col items-center justify-center space-y-3">
                            <div className="p-4 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                              <Inbox size={36} />
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-300">{t.noDataTitle}</p>
                              <p className="text-xs text-slate-500 max-w-sm mx-auto">{t.noDataDesc}</p>
                            </div>
                            <button
                              onClick={() => {
                                setEditingExam(null);
                                setIsModalOpen(true);
                              }}
                              className="mt-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer"
                            >
                              <PlusCircle size={14} /> {t.addExam}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DEADLINES & EXAM WINDOW CONTROL */}
        {activeMainTab === 'deadlines' && (
          <div className={`${cardClassName} space-y-6`}>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Clock size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold">Xakamaynta Waqtiga Imtixaanada & Macallimiinta (Exam Windows & Deadlines)</h2>
                <p className="text-xs text-slate-400">Macallinku wuxuu courseda ku dari karaa / gelinkaraa keliya marka xilligan la furo oo aanu deadline-ku dhicin.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-slate-800/40 border border-slate-700/50">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">Taariikhda & Waqtiga Furan/Xidhitaanka Macallinka</label>
                  <input 
                    type="datetime-local"
                    value={examDeadline}
                    onChange={(e) => setExamDeadline(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-sm font-bold border outline-none ${
                      darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-slate-300 text-black'
                    }`}
                  />
                </div>
                <p className="text-xs text-slate-400">
                  Marka waqtigani dhammaado, gelinta ama wax ka beddelka imtixaannada macallimiintu way xidhmi doonaan.
                </p>
              </div>

              <div className="space-y-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-700/50 pt-4 md:pt-0 md:pl-6">
                <div>
                  <h4 className="text-sm font-bold text-slate-200 mb-1">Xaaladda Joojinta Degdegga ah (Global Lock)</h4>
                  <p className="text-xs text-slate-400 mb-4">Haddii aad rabto inaad si degdeg ah u xidho ama u furto gelinta macallimiinta:</p>
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setIsSubmissionLocked(!isSubmissionLocked);
                        setSuccessMessage(isSubmissionLocked ? "Nidaamkii macallimiinta waa la furay!" : "Nidaamkii macallimiinta waa la xidhay (Locked)!");
                        setTimeout(() => setSuccessMessage(""), 3500);
                      }}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition cursor-pointer ${
                        isSubmissionLocked 
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30' 
                          : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                      }`}
                    >
                      {isSubmissionLocked ? <Unlock size={16} /> : <Lock size={16} />}
                      {isSubmissionLocked ? "Fur Nidaamka Macallinka" : "Xidh Nidaamka Macallinka"}
                    </button>
                  </div>
                </div>

                <div className={`p-3 rounded-xl text-xs font-semibold ${isSubmissionLocked ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'}`}>
                  Xaaladda Hadda: {isSubmissionLocked ? "🔒 Waa la xidhay (Locked for Teachers)" : "🟢 Waa Furan yahay (Accepting Teacher Exams)"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: APPROVALS & EXAM PAPER PREVIEW */}
        {activeMainTab === 'approvals' && (
          <div className={`${cardClassName} space-y-6`}>
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold">Ansixinta & Fiirinta Warqadaha Imtixaanka (Exam Papers Preview & Approval)</h2>
                <p className="text-xs text-slate-400">Halkan maamuluhu wuxuu ku hubin karaa warqadda imtixaanka ee macallinku soo geliyey (Anti-cheating check) intaan la ansixin[cite: 2].</p>
              </div>
              <button 
                onClick={() => alert("Dhamaan imtixaanada la doortay waa la ansixiyay!")}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer"
              >
                <CheckCircle2 size={16} /> Ansixi Inta La Doortay (Approve Selected)
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/50">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={`border-b text-xs uppercase tracking-wider ${darkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-500 bg-slate-100'}`}>
                    <th className="py-3 px-4"><input type="checkbox" className="rounded accent-blue-600 cursor-pointer" /></th>
                    <th className="py-3 px-4">Imtixaanka & Maadada</th>
                    <th className="py-3 px-4">Macallinka</th>
                    <th className="py-3 px-4">Fasalka</th>
                    <th className="py-3 px-4">Warqadda Imtixaanka (Paper)</th>
                    <th className="py-3 px-4 text-right">Ficillada Maamulka</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-xs sm:text-sm">
                  {examsList.length > 0 ? (
                    examsList.map((exam) => (
                      <tr key={exam.id} className="hover:bg-blue-500/5 transition">
                        <td className="py-3 px-4"><input type="checkbox" className="rounded accent-blue-600 cursor-pointer" /></td>
                        <td className="py-3 px-4 font-bold text-slate-200">{exam.exam_name} ({exam.subject})</td>
                        <td className="py-3 px-4 text-slate-300">{exam.teacher}</td>
                        <td className="py-3 px-4 text-slate-300">{exam.grade}</td>
                        <td className="py-3 px-4">
                          {exam.exam_paper_url ? (
                            <button
                              onClick={() => setPreviewPaperUrl(exam.exam_paper_url)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-bold cursor-pointer"
                            >
                              <ImageIcon size={14} /> Preview Paper
                            </button>
                          ) : (
                            <span className="text-slate-500 text-xs italic">Not Uploaded</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button 
                            onClick={() => alert(`Approved exam paper for ${exam.exam_name}`)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 font-bold text-xs transition cursor-pointer"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => alert(`Rejected/Returned for revision: ${exam.exam_name}`)}
                            className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 font-bold text-xs transition cursor-pointer"
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <div className="flex flex-col items-center justify-center space-y-3">
                          <div className="p-4 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <AlertTriangle size={36} />
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-300">Ma jiraan warqado imtixaan oo sugaya ansixin</p>
                            <p className="text-xs text-slate-500">Marka macallimiintu soo gudbiyaan warqadaha imtixaanka, halkan ayay kasoo muuqan doonaan.</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: REPORTS & PRINTING */}
        {activeMainTab === 'reports' && (
          <div className={`${cardClassName} space-y-6`}>
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold">Warbixinta Guud & Daabacaadda Rasmi ah (Reports & Printing)</h2>
                <p className="text-xs text-slate-400">Daabac ama dhoofi warbixinnada imtixaanada ee sanadkan ama semester-ka.</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer"
                >
                  <Printer size={16} /> Print Report Cards
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 space-y-2">
                <h4 className="text-sm font-bold text-blue-400">Master Grade Sheet</h4>
                <p className="text-xs text-slate-400">Warqadda ugu dambaysa ee ay ku midoobayaan dhibcaha dhammaan ardayda fasalka.</p>
                <button onClick={() => alert("Downloading Master Grade Sheet...")} className="mt-2 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer">
                  <Download size={14} /> Download PDF
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 space-y-2">
                <h4 className="text-sm font-bold text-blue-400">Subject Performance Analysis</h4>
                <p className="text-xs text-slate-400">Falanqayn muujinaysa maadada ardaydu ugu dhibcaha badan yihiin iyo tan ugu hooseysa.</p>
                <button onClick={() => alert("Downloading Subject Analysis...")} className="mt-2 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer">
                  <Download size={14} /> Download PDF
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 space-y-2">
                <h4 className="text-sm font-bold text-blue-400">Official Transcript Summary</h4>
                <p className="text-xs text-slate-400">Warbixinta rasmiga ah ee ardayga ee celceliska sanadlaha ah.</p>
                <button onClick={() => alert("Downloading Transcripts...")} className="mt-2 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer">
                  <Download size={14} /> Download PDF
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* EXAM PAPER PREVIEW MODAL */}
      {previewPaperUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className={`relative w-full max-w-3xl rounded-3xl p-6 shadow-2xl border ${
            darkMode ? 'bg-[#111827] border-blue-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <ImageIcon className="text-blue-500" size={20} /> Preview Warqadda Imtixaanka (Exam Paper)
              </h3>
              <button onClick={() => setPreviewPaperUrl(null)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div className="w-full h-96 bg-slate-900 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-700">
                <img src={previewPaperUrl} alt="Exam Paper Preview" className="object-contain max-h-full max-w-full" />
              </div>
              <p className="text-xs text-slate-400 text-center">Hubi in su'aalahu sax yihiin oo aysan jirin wax khayaano ah kahor inta aadan approval siinin[cite: 2].</p>
              <div className="flex justify-end">
                <button onClick={() => setPreviewPaperUrl(null)} className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer">
                  Xidh (Close)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl border ${
            darkMode ? 'bg-[#111827] border-blue-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold">{t.modalTitle}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>

            <form onSubmit={handleSaveExam} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">{t.examName}</label>
                  <input
                    type="text"
                    required
                    value={formData.exam_name}
                    onChange={(e) => setFormData({ ...formData, exam_name: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border outline-none ${
                      darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-black'
                    }`}
                    placeholder="Ex: Mid-Term Examination"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">{t.subject}</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border outline-none ${
                      darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-black'
                    }`}
                    placeholder="Ex: Mathematics"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Upload Exam Paper (Image URL / Link)</label>
                <input
                  type="text"
                  value={formData.exam_paper_url}
                  onChange={(e) => setFormData({ ...formData, exam_paper_url: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border outline-none ${
                    darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-black'
                  }`}
                  placeholder="Paste image URL of the exam paper here..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-700 text-slate-300">
                  {t.cancel}
                </button>
                <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg">
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}