import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../lib/authStore";
import {
  FileSpreadsheet, PlusCircle, Search, Edit3, Trash2, Loader2, X,
  CheckCircle2, XCircle, Printer, Filter, Upload, FileText, Clock,
  Users, AlertTriangle, Inbox, ShieldCheck, Calendar, MapPin, Download, Settings2, SlidersHorizontal, Eye,
  AlertCircle,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  Layers,
  Lock,
  RefreshCw,
  Send,
} from 'lucide-react';
import { useApp } from '../contexts/appContext';
import { NetworkSensor } from "../components/common/NetworkSensor";
import CalendarDatePicker from "../components/CalendarDatePicker";
import { db } from "../offline/db";
import { addToSyncQueue } from "../offline/syncQueue";
import { initializeOfflineSync } from "../offline/syncManager";
import { createPortal } from "react-dom";

const BUCKET = "exam-papers";
const MAX_FILE_MB = 10;

/** Mobile tab scroller with real, non-overlapping previous/next controls. */
function MobileTabScroller({
  children,
  className = "",
  label = "Tab navigation",
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateScrollState();
    const observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(updateScrollState)
      : null;
    observer?.observe(el);
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      observer?.disconnect();
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState, children]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction === "left" ? -Math.max(180, el.clientWidth * 0.7) : Math.max(180, el.clientWidth * 0.7), behavior: "smooth" });
  };

  return (
    <div className="flex w-full min-w-0 max-w-full items-center gap-1">
      <button
        type="button"
        aria-label={`Scroll ${label} left`}
        title="Scroll left"
        onClick={() => scroll("left")}
        disabled={!canScrollLeft}
        className={`md:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
          canScrollLeft ? "border-blue-500/40 bg-blue-600/10 text-blue-500 hover:bg-blue-600/20" : "border-transparent bg-slate-500/5 text-slate-400/30"
        }`}
      >
        <ChevronLeft size={19} />
      </button>
      <div
        ref={scrollerRef}
        className={`min-w-0 flex-1 overflow-x-auto overscroll-x-contain scroll-smooth ${className}`}
        onKeyUp={updateScrollState}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label={`Scroll ${label} right`}
        title="Scroll right"
        onClick={() => scroll("right")}
        disabled={!canScrollRight}
        className={`md:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
          canScrollRight ? "border-blue-500/40 bg-blue-600/10 text-blue-500 hover:bg-blue-600/20" : "border-transparent bg-slate-500/5 text-slate-400/30"
        }`}
      >
        <ChevronRight size={19} />
      </button>
    </div>
  );
}

/* =========================================================
   TRANSLATIONS (Somali / English / Amharic)
========================================================= */
const translations: Record<string, any> = {
  so: {
    title: "Maamulka Imtixaanada",
    subtitleManager: "Imtixaanada rasmiga ah, ansixinta warqadaha, invigilators-ka iyo deadlines-ka",
    subtitleTeacher: "Warqadaha imtixaankaaga iyo waajibaadka ilaalinta imtixaanka",
    tabExams: "Imtixaanada", tabPapers: "Warqadaha", tabInvigilators: "Ilaaliyeyaasha",
    tabDeadlines: "Kama Danbaysta", tabReports: "Warbixinno", tabSetup: "Qiimaynta & darajayn",
    formalExam: "Imtixaanka Rasmiga ah", formalExamSubtitle: "Imtixaannada Term-ka / Final-ka", studentMarksEntry: "Gelinta Dhibcaha Ardayda",
    continuousAssessment: "Qiimaynta Joogtada ah", continuousAssessmentSubtitle: "Shaqooyinka fasalka iyo imtixaannada gaagaaban",
    setupAssessmentBtn: "Setup Assessment",
    tabCreated: "Imtixaanada La Abuuray", tabAssigned: "Imtixaanada La Igu Xilsaaray",
    addExam: "Imtixaan Cusub Abuur", editExam: "Wax Ka Beddel Imtixaanka", newExam: "Imtixaan Rasmi Ah Oo Cusub",
    searchPlaceholder: "Ku raadi imtixaan, maaddo, macallin...",
    filtersTitle: "Sifeeyayaal", reset: "Masax", all: "Dhammaan",
    academicYear: "Sanad Dugsiyeed", term: "Term", grade: "Fasalka (Grade)", subject: "Maadada",
    subjectTeacher: "Macallinka Maadada", examName: "Magaca Imtixaanka", examType: "Nooca",
    examDate: "Taariikhda", startTime: "Bilowga", endTime: "Dhammaadka", room: "Qolka",
    maxMarks: "Dhibcaha Ugu Badan", passingMarks: "Dhibcaha Gudbinta", instructions: "Tilmaamo",
    paperDeadline: "Deadline-ka Warqadda",
    save: "Keydso", saveDraft: "Keydi Qabyo", saveAndActivate: "Keydi & Firfircooni Gali",
    cancel: "Jooji", delete: "Tirtir", edit: "Wax ka beddel", view: "Eeg", refresh: "Cusboonaysii",
    open: "Fur", print: "Daabac", approve: "Ansixi", reject: "Diid", upload: "Soo Geli Warqad", replace: "Beddel Warqadda",
    paperNone: "Warqad ma jirto", pending: "Sugaya", approved: "La Ansixiyey", rejected: "La Diiday",
    upcoming: "Soo Socda", active: "Maanta", completed: "Dhammaaday",
    totalExams: "Wadarta Imtixaanada", upcomingExams: "Soo Socda", papersPending: "Warqado Sugaya Ansixin",
    sectionsUncovered: "Sections La'aan Invigilator",
    paper: "Warqadda", status: "Xaaladda", section: "Section", invigilator: "Invigilator", actions: "Ficillada",
    coverage: "Ilaalinta",
    noExams: "Imtixaan lama helin", noExamsDesc: "Beddel sifeeyayaasha ama abuur imtixaan cusub.",
    confirmDelete: "Ma hubtaa inaad tirtirto imtixaankan?",
    savedMsg: "Imtixaanka waa la keydiyay!", deletedMsg: "Imtixaanka waa la tirtiray!",
    uploadedMsg: "Warqadda waa la gudbiyey, waxay sugaysaa ansixin.",
    approvedMsg: "Warqadda waa la ansixiyey.", rejectedMsg: "Warqadda waa la diiday.",
    invSaved: "Invigilator-ka waa la keydiyey.", invRemoved: "Invigilator-ka waa laga saaray.",
    badFile: "Kaliya .pdf, .doc ama .docx ayaa la oggol yahay.",
    tooBig: "Faylku aad buu u weyn yahay (ugu badnaan {n} MB).",
    deadlinePassed: "Deadline-ka waa dhacay — warqad lama soo gelin karo.",
    noTeacherRecord: "Akoonkaaga lama xiriirin diiwaanka macallimiinta.",
    setupNeeded: "Xogta cusub (exam_papers / exam_invigilators) lama helin. Fadlan run-garee exams_migration.sql.",
    rejectTitle: "Diidmada Warqadda", rejectReason: "Sababta diidmada (macallinku wuu arkayaa)", reasonRequired: "Fadlan qor sabab.",
    reviewNote: "Sababta", selectExam: "Dooro imtixaan", sectionsOf: "Sections-ka imtixaankan",
    noneAssigned: "Lama xilsaarin", roomOptional: "Qol (ikhtiyaar)", busy: "mashquul",
    busyWarn: "Digniin: macallinkan wuxuu horay u leeyahay ilaalin kale isla waqtigan.",
    noSections: "Fasalkan section ma leh.",
    deadline: "Deadline", noDeadline: "Deadline ma jiro", overdue: "Dhacay", saveDeadline: "Keydi",
    exportCsv: "Dhoofi CSV", printReport: "Daabac Warbixinta",
    createdEmpty: "Imtixaan lagu xilsaaray diyaarinta warqadda ma jiro.",
    assignedEmpty: "Weli lagu xilsaarin ilaalinta imtixaan.",
    approvedOpen: "Warqaddan waa la ansixiyey — fur oo daabac.",
    dutyCount: "Waajibaadka ilaalinta",
    morning: "Fur",
    invigilatorDuty: "Waajibaadka Ilaalinta",
    chooseTeacher: "— Dooro macallin —",
    createAssessmentTitle: "Abuur Qiimayn (Assessment)",
    editAssessmentTitle: "Wax Ka Beddel Qabyada Qiimaynta",
    assessmentHint: "Qaybaha qiimayntu waa inay si sax ah u gaaraan 100 dhibcood.",
    calendarSystem: "Nidaamka Taariikhda",
    structureName: "Magaca Qaabka",
    classesSelectHint: "Darajooyinka (dooro hal ama dhowr; dhammaan sections-kooda waa lagu darayaa)",
    assessmentComponents: "Qaybaha Qiimaynta",
    frequency: "Inta jeer ee semester-ka", oncePerSemester: "Hal mar semester kasta", multiplePerSemester: "Marar badan semester kasta",
    component: "Qaybta",
    code: "Koodhka",
    maxMarksShort: "Dhibcaha Ugu Badan",
    addComponent: "Ku Dar Qayb",
    semesterSharedNote: "Semester 1 iyo Semester 2 waxay wadaagaan isla qaybahan. Semester kastaa wuxuu ka kooban yahay 100 dhibcood.",
    existingStructuresTitle: "Qaababka Qiimaynta Ee Jira",
    existingStructuresDesc: "Noocyada qiimaynta ee sanad dugsiyeedka iyo kalandarka hadda jira.",
    noStructuresFound: "Qaab qiimayn ah lama helin sanad dugsiyeedkan.",
    gradeScaleTitle: "Miisaanka Darajooyinka Dugsiga",
    gradeScaleDesc: "Xuduudaha darajooyinka sanad dugsiyeedkan (akhis kaliya boggan).",
    noGradeScaleFound: "Miisaan darajo ah looma dejin sanad dugsiyeedkan.",
    gradeLabel: "Darajada",
    minPct: "Ugu Yar %",
    maxPct: "Ugu Badan %",
    description: "Sharaxaad",
    version: "Nooca (Version)",
    classesCol: "Fasallada",
    assessmentCol: "Qiimaynta",
    ethiopianCalendar: "Itoobiyaan",
    gregorianCalendar: "Giriigaan",
    notConfigured: "Lama dejin",
  },
  en: {
    title: "Exam Management",
    subtitleManager: "Official exams, paper approvals, invigilators and deadlines",
    subtitleTeacher: "Your exam papers and invigilation duties",
    tabExams: "Exams", tabPapers: "Papers", tabInvigilators: "Invigilators",
    tabDeadlines: "Deadlines", tabReports: "Reports", tabSetup: "Assessment & Grading",
    formalExam: "Formal Exam", formalExamSubtitle: "Term / Final exams", studentMarksEntry: "Student Marks Entry",
    continuousAssessment: "Continuous Assessment", continuousAssessmentSubtitle: "Classwork & quizzes",
    setupAssessmentBtn: "Setup Assessment",
    tabCreated: "Created Exams", tabAssigned: "Assigned Exams",
    addExam: "Create Exam", editExam: "Edit Exam", newExam: "New Official Exam",
    searchPlaceholder: "Search exam, subject, teacher...",
    filtersTitle: "Filters", reset: "Reset", all: "All",
    academicYear: "Academic Year", term: "Term", grade: "Grade", subject: "Subject",
    subjectTeacher: "Subject Teacher", examName: "Exam Name", examType: "Type",
    examDate: "Exam Date", startTime: "Start", endTime: "End", room: "Room",
    maxMarks: "Max Marks", passingMarks: "Passing Marks", instructions: "Instructions",
    paperDeadline: "Paper Deadline",
    save: "Save", saveDraft: "Save Draft", saveAndActivate: "Save & Activate",
    cancel: "Cancel", delete: "Delete", edit: "Edit", view: "View", refresh: "Refresh",
    open: "Open", print: "Print", approve: "Approve", reject: "Reject", upload: "Upload Paper", replace: "Replace Paper",
    paperNone: "No paper", pending: "Pending", approved: "Approved", rejected: "Rejected",
    upcoming: "Upcoming", active: "Today", completed: "Completed",
    totalExams: "Total Exams", upcomingExams: "Upcoming", papersPending: "Papers Awaiting Approval",
    sectionsUncovered: "Sections Without Invigilator",
    paper: "Paper", status: "Status", section: "Section", invigilator: "Invigilator", actions: "Actions",
    coverage: "Invigilation",
    noExams: "No exams found", noExamsDesc: "Adjust the filters or create a new exam.",
    confirmDelete: "Are you sure you want to delete this exam?",
    savedMsg: "Exam saved!", deletedMsg: "Exam deleted!",
    uploadedMsg: "Paper submitted — waiting for approval.",
    approvedMsg: "Paper approved.", rejectedMsg: "Paper rejected.",
    invSaved: "Invigilator saved.", invRemoved: "Invigilator removed.",
    badFile: "Only .pdf, .doc or .docx files are allowed.",
    tooBig: "File is too large (max {n} MB).",
    deadlinePassed: "The deadline has passed — papers can no longer be submitted.",
    noTeacherRecord: "Your account is not linked to a teacher record.",
    setupNeeded: "The new tables (exam_papers / exam_invigilators) were not found. Please run exams_migration.sql.",
    rejectTitle: "Reject Paper", rejectReason: "Reason for rejection (the teacher will see it)", reasonRequired: "Please enter a reason.",
    reviewNote: "Reason", selectExam: "Select an exam", sectionsOf: "Sections of this exam",
    noneAssigned: "Not assigned", roomOptional: "Room (optional)", busy: "busy",
    busyWarn: "Warning: this teacher already has another invigilation at an overlapping time.",
    noSections: "This grade has no sections.",
    deadline: "Deadline", noDeadline: "No deadline", overdue: "Overdue", saveDeadline: "Save",
    exportCsv: "Export CSV", printReport: "Print Report",
    createdEmpty: "No exams have been assigned to you for paper preparation.",
    assignedEmpty: "You have not been assigned to invigilate any exam yet.",
    approvedOpen: "This paper is approved — you can open and print it.",
    dutyCount: "Invigilation duties",
    morning: "Open",
    invigilatorDuty: "Invigilation Duty",
    chooseTeacher: "— Select teacher —",
    createAssessmentTitle: "Create Assessment",
    editAssessmentTitle: "Edit Assessment Draft",
    assessmentHint: "Components must total exactly 100 marks.",
    calendarSystem: "Calendar System",
    structureName: "Structure Name",
    classesSelectHint: "Grades (select one or more; all their sections are included)",
    assessmentComponents: "Assessment Components",
    frequency: "Frequency per semester", oncePerSemester: "Once per semester", multiplePerSemester: "Multiple times per semester",
    component: "Component",
    code: "Code",
    maxMarksShort: "Max Marks",
    addComponent: "Add Component",
    semesterSharedNote: "Semester 1 and Semester 2 share the same components. Each semester totals 100 marks.",
    existingStructuresTitle: "Existing Assessment Structures",
    existingStructuresDesc: "Assessment versions for the current academic year and calendar.",
    noStructuresFound: "No assessment structures found for this academic year.",
    gradeScaleTitle: "School-wide Grade Scale",
    gradeScaleDesc: "Existing grade boundaries for this academic year (read-only on this page).",
    noGradeScaleFound: "No grade scale configured for this academic year.",
    gradeLabel: "Grade",
    minPct: "Minimum %",
    maxPct: "Maximum %",
    description: "Description",
    version: "Version",
    classesCol: "Classes",
    assessmentCol: "Assessment",
    ethiopianCalendar: "Ethiopian",
    gregorianCalendar: "Gregorian",
    notConfigured: "Not configured",
  },
  am: {
    title: "የፈተና አስተዳደር",
    subtitleManager: "ኦፊሴላዊ ፈተናዎች፣ የወረቀት ማጽደቂያዎች፣ ተቆጣጣሪዎች እና የጊዜ ገደቦች",
    subtitleTeacher: "የፈተና ወረቀቶችዎ እና የፈተና ቁጥጥር ኃላፊነቶችዎ",
    tabExams: "ፈተናዎች", tabPapers: "ወረቀቶች", tabInvigilators: "ተቆጣጣሪዎች",
    tabDeadlines: "የጊዜ ገደብ", tabReports: "ሪፖርቶች", tabSetup: "ግምገማ እና ውጤት አሰጣጥ",
    formalExam: "መደበኛ ፈተና", formalExamSubtitle: "የተርም / የመጨረሻ ፈተናዎች", studentMarksEntry: "የተማሪ ውጤት ማስገቢያ",
    continuousAssessment: "ቀጣይነት ያለው ግምገማ", continuousAssessmentSubtitle: "የክፍል ሥራዎች እና አጫጭር ፈተናዎች",
    setupAssessmentBtn: "ግምገማ ያዋቅሩ",
    tabCreated: "የተፈጠሩ ፈተናዎች", tabAssigned: "የተመደቡ ፈተናዎች",
    addExam: "ፈተና ፍጠር", editExam: "ፈተና አስተካክል", newExam: "አዲስ ኦፊሴላዊ ፈተና",
    searchPlaceholder: "ፈተና፣ ርዕሰ ጉዳይ፣ መምህር ይፈልጉ...",
    filtersTitle: "ማጣሪያዎች", reset: "ዳግም አስጀምር", all: "ሁሉም",
    academicYear: "የትምህርት ዘመን", term: "ተርም", grade: "ደረጃ", subject: "ርዕሰ ጉዳይ",
    subjectTeacher: "የርዕሰ ጉዳይ መምህር", examName: "የፈተና ስም", examType: "ዓይነት",
    examDate: "የፈተና ቀን", startTime: "መጀመሪያ", endTime: "መጨረሻ", room: "ክፍል ቁጥር",
    maxMarks: "ከፍተኛ ነጥብ", passingMarks: "የማለፊያ ነጥብ", instructions: "መመሪያዎች",
    paperDeadline: "የወረቀት የጊዜ ገደብ",
    save: "አስቀምጥ", saveDraft: "ረቂቅ አስቀምጥ", saveAndActivate: "አስቀምጥ እና አንቃ",
    cancel: "ሰርዝ", delete: "ሰርዝ", edit: "አስተካክል", view: "ይመልከቱ", refresh: "አድስ",
    open: "ክፈት", print: "አትም", approve: "አጽድቅ", reject: "ውድቅ አድርግ", upload: "ወረቀት ስቀል", replace: "ወረቀት ቀይር",
    paperNone: "ወረቀት የለም", pending: "በመጠባበቅ ላይ", approved: "ጸድቋል", rejected: "ውድቅ ተደርጓል",
    upcoming: "የሚመጣ", active: "ዛሬ", completed: "ተጠናቋል",
    totalExams: "ጠቅላላ ፈተናዎች", upcomingExams: "የሚመጡ", papersPending: "ማጽደቅ የሚጠብቁ ወረቀቶች",
    sectionsUncovered: "ተቆጣጣሪ የሌላቸው ክፍሎች",
    paper: "ወረቀት", status: "ሁኔታ", section: "ሴክሽን", invigilator: "ተቆጣጣሪ", actions: "ድርጊቶች",
    coverage: "ቁጥጥር",
    noExams: "ምንም ፈተና አልተገኘም", noExamsDesc: "ማጣሪያዎችን ይቀይሩ ወይም አዲስ ፈተና ይፍጠሩ።",
    confirmDelete: "ይህን ፈተና መሰረዝ እንደሚፈልጉ እርግጠኛ ነዎት?",
    savedMsg: "ፈተናው ተቀምጧል!", deletedMsg: "ፈተናው ተሰርዟል!",
    uploadedMsg: "ወረቀቱ ቀርቧል — ማጽደቅ በመጠባበቅ ላይ።",
    approvedMsg: "ወረቀቱ ጸድቋል።", rejectedMsg: "ወረቀቱ ውድቅ ተደርጓል።",
    invSaved: "ተቆጣጣሪው ተቀምጧል።", invRemoved: "ተቆጣጣሪው ተወግዷል።",
    badFile: "የሚፈቀዱት .pdf፣ .doc ወይም .docx ፋይሎች ብቻ ናቸው።",
    tooBig: "ፋይሉ በጣም ትልቅ ነው (ከፍተኛ {n} MB)።",
    deadlinePassed: "የጊዜ ገደቡ አልፏል — ከዚህ በኋላ ወረቀት ማስገባት አይቻልም።",
    noTeacherRecord: "መለያዎ ከመምህር መዝገብ ጋር አልተገናኘም።",
    setupNeeded: "አዳዲሶቹ ሰንጠረዦች (exam_papers / exam_invigilators) አልተገኙም። እባክዎ exams_migration.sql ያሂዱ።",
    rejectTitle: "ወረቀት ውድቅ ማድረጊያ", rejectReason: "ውድቅ የተደረገበት ምክንያት (መምህሩ ያየዋል)", reasonRequired: "እባክዎ ምክንያት ያስገቡ።",
    reviewNote: "ምክንያት", selectExam: "ፈተና ይምረጡ", sectionsOf: "የዚህ ፈተና ሴክሽኖች",
    noneAssigned: "አልተመደበም", roomOptional: "ክፍል (አማራጭ)", busy: "ስራ ላይ",
    busyWarn: "ማስጠንቀቂያ፦ ይህ መምህር በተመሳሳይ ሰዓት ሌላ የቁጥጥር ኃላፊነት አለው።",
    noSections: "ይህ ክፍል ምንም ሴክሽን የለውም።",
    deadline: "የጊዜ ገደብ", noDeadline: "የጊዜ ገደብ የለም", overdue: "ያለፈበት", saveDeadline: "አስቀምጥ",
    exportCsv: "CSV ላክ", printReport: "ሪፖርት አትም",
    createdEmpty: "ለወረቀት ዝግጅት የተመደቡልዎ ፈተናዎች የሉም።",
    assignedEmpty: "እስካሁን ለማንኛውም ፈተና ቁጥጥር አልተመደቡም።",
    approvedOpen: "ይህ ወረቀት ጸድቋል — መክፈት እና ማተም ይችላሉ።",
    dutyCount: "የቁጥጥር ኃላፊነቶች",
    morning: "ክፈት",
    invigilatorDuty: "የቁጥጥር ኃላፊነት",
    chooseTeacher: "— መምህር ይምረጡ —",
    createAssessmentTitle: "ግምገማ ይፍጠሩ",
    editAssessmentTitle: "የግምገማ ረቂቅ ያስተካክሉ",
    assessmentHint: "አካላት በድምሩ በትክክል 100 ነጥብ መሆን አለባቸው።",
    calendarSystem: "የቀን አቆጣጠር ስርዓት",
    structureName: "የመዋቅር ስም",
    classesSelectHint: "ደረጃዎች (አንድ ወይም ብዙ ይምረጡ፤ ሁሉም ክፍሎች ይካተታሉ)",
    assessmentComponents: "የግምገማ አካላት",
    frequency: "በየሴሚስተሩ ድግግሞሽ", oncePerSemester: "በየሴሚስተሩ አንድ ጊዜ", multiplePerSemester: "በየሴሚስተሩ ብዙ ጊዜ",
    component: "አካል",
    code: "ኮድ",
    maxMarksShort: "ከፍተኛ ነጥብ",
    addComponent: "አካል ጨምር",
    semesterSharedNote: "ሴሚስተር 1 እና ሴሚስተር 2 ተመሳሳይ አካላትን ይጋራሉ። እያንዳዱ ሴሚስተር በድምሩ 100 ነጥብ ነው።",
    existingStructuresTitle: "ነባር የግምገማ መዋቅሮች",
    existingStructuresDesc: "ለአሁኑ የትምህርት ዘመን እና የቀን አቆጣጠር የግምገማ ስሪቶች።",
    noStructuresFound: "ለዚህ የትምህርት ዘመን ምንም የግምገማ መዋቅር አልተገኘም።",
    gradeScaleTitle: "የትምህርት ቤቱ የውጤት ሚዛን",
    gradeScaleDesc: "ለዚህ የትምህርት ዘመን ነባር የውጤት ወሰኖች።",
    noGradeScaleFound: "ለዚህ የትምህርት ዘመን የውጤት ሚዛን አልተዋቀረም።",
    gradeLabel: "ደረጃ",
    minPct: "ዝቅተኛ %",
    maxPct: "ከፍተኛ %",
    description: "መግለጫ",
    version: "ስሪት",
    classesCol: "ክፍሎች",
    assessmentCol: "ግምገማ",
    ethiopianCalendar: "ኢትዮጵያዊ",
    gregorianCalendar: "ግሪጎሪያን",
    notConfigured: "አልተዋቀረም",
  },
};

/* =========================================================
   HELPERS
========================================================= */
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const examStatusOf = (e: any) => {
  if (!e.exam_date) return "upcoming";
  const today = localToday();
  if (e.exam_date > today) return "upcoming";
  if (e.exam_date < today) return "completed";
  return "active";
};

const toMin = (s?: string | null) => {
  if (!s) return null;
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
};

const overlaps = (a: any, b: any) => {
  if (!a.exam_date || a.exam_date !== b.exam_date) return false;
  const as = toMin(a.start_time), ae = toMin(a.end_time), bs = toMin(b.start_time), be = toMin(b.end_time);
  if (as === null || ae === null || bs === null || be === null) return true;
  return as < be && bs < ae;
};

const toLocalInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

const esc = (v: any) =>
  String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as any)[c]);

const fmtTime = (s?: string | null) => (s ? s.slice(0, 5) : "—");

type CalendarType = "ethiopian" | "gregorian";

const formatCalendarDate = (value?: string | null, calendarType: CalendarType = "ethiopian") => {
  if (!value) return "—";
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = dateOnly ? new Date(`${value}T12:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  if (calendarType === "ethiopian") {
    return `${new Intl.DateTimeFormat("en-u-ca-ethiopic-nu-latn", {
      day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Addis_Ababa",
    }).format(date)} E.C.`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Africa/Addis_Ababa",
  }).format(date);
};

const fmtDateTime = (iso?: string | null, calendarType: CalendarType = "ethiopian") => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return `${formatCalendarDate(iso, calendarType)} · ${new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Addis_Ababa",
  }).format(date)}`;
};

const personName = (p: any) => (p ? `${p.first_name || ""} ${p.last_name || ""}`.trim() : "—");

type SchoolCalendarSettings = {
  calendar_system?: string | null;
  calendar_type?: string | null;
};

function getSchoolCalendarType(
  settings?: SchoolCalendarSettings | null,
  profile?: { calendar_type?: string | null } | null,
): CalendarType {
  const system = String(settings?.calendar_system ?? "").trim().toLowerCase();
  if (system === "ethiopian" || system === "eth" || system === "et") return "ethiopian";
  if (system === "gregorian" || system === "gre" || system === "gr") return "gregorian";

  const type = String(settings?.calendar_type ?? "").trim().toUpperCase();
  if (type === "ETH") return "ethiopian";
  if (type === "GRE") return "gregorian";

  const profileType = String(
    (profile as { calendar_type?: string | null } | null)?.calendar_type ?? "",
  ).trim().toUpperCase();
  if (profileType === "ETH") return "ethiopian";
  if (profileType === "GRE") return "gregorian";

  try {
    const storedValues = typeof localStorage !== "undefined"
      ? [
          localStorage.getItem("school_calendar_type"),
          localStorage.getItem("calendar_type"),
          localStorage.getItem("app_calendar"),
        ]
      : [];
    const stored = storedValues.find(Boolean)?.toString().trim().toLowerCase() || "";
    if (["ethiopian", "eth", "et"].includes(stored) || stored.includes("ethiop")) return "ethiopian";
    if (["gregorian", "gre", "gr"].includes(stored) || stored.includes("gregor")) return "gregorian";
  } catch {
    // Ignore unavailable browser storage.
  }

  return "ethiopian";
}

function calendarCacheKey(schoolId: string) {
  return `maamulx_school_calendar_type_v1:${schoolId}`;
}

function academicYearCacheKey(schoolId: string) {
  return `maamulx_school_academic_year_v1:${schoolId}`;
}

const inputClass = (dark: boolean) =>
  `w-full px-3 py-2 rounded-xl text-xs sm:text-sm border outline-none ${
    dark ? "bg-[#1F2937] border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
  }`;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">{label}</label>
      {children}
    </div>
  );
}

function PaperBadge({ status, t }: { status?: string; t: any }) {
  const styles: Record<string, string> = {
    approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    rejected: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    none: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  };
  const key = status || "none";
  const label = key === "approved" ? t.approved : key === "pending" ? t.pending : key === "rejected" ? t.rejected : t.paperNone;
  return <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap ${styles[key]}`}>{label}</span>;
}

const EMPTY_FORM = {
  exam_name: "", exam_type: "Mid-Term", academic_year: "", term: "Term 1", grade: "",
  assessment_structure_id: "", assessment_semester: "", class_id: "",
  subject_id: "", teacher_id: "", exam_date: "", start_time: "", end_time: "", room: "",
  max_marks: 100, passing_marks: 50, instructions: "", paper_deadline: "",
};

const defaultAssessmentComponents = (makeId: () => string) => [
  { id: makeId(), component_name: "Mid Exam", component_code: "MID", max_marks: 30, frequency: "once", sort_order: 1 },
  { id: makeId(), component_name: "Book Evaluation", component_code: "BOOK", max_marks: 10, frequency: "once", sort_order: 2 },
  { id: makeId(), component_name: "Assignment", component_code: "ASSIGN", max_marks: 10, frequency: "once", sort_order: 3 },
  { id: makeId(), component_name: "Final Exam", component_code: "FINAL", max_marks: 50, frequency: "once", sort_order: 4 },
];

const continuousAssessmentTranslations: Record<string, Record<string, string>> = {
  en: {
    title: "Continuous Assessment", subtitle: "Teacher activities, mark entry and Manager approval", search: "Search by name / activity", sortBy: "Sort by name", nameAsc: "Name A–Z", nameDesc: "Name Z–A",
    refresh: "Refresh", newActivity: "New Activity", selectAll: "Select all submitted",
    selected: "selected", approveSelected: "Approve Selected", processing: "Processing...",
    select: "Select", activity: "Activity", component: "Component", class: "Class",
    subject: "Subject", semester: "Semester", marks: "Marks", max: "Max", status: "Status",
    action: "Action", preview: "Preview", edit: "Edit", openToEdit: "Open to Edit", openToEditConfirm: 'Open "{name}" for editing? Its status will become Draft so the teacher can correct it and submit it again.', reopenedToDraft: '"{name}" is now Draft. The teacher can edit and submit it again.', approve: "Approve", reject: "Reject",
    empty: "No Continuous Assessment activities found.", reviewNote: "Review note (optional)",
    reviewNoteHint: "The note is saved with the review decision.",
    editActivity: "Edit Assessment Activity", createActivity: "Create Assessment Activity",
    formSubtitle: "Set the activity details and maximum marks. You will enter student marks in the next step.",
    structure: "Assessment structure", chooseStructure: "Select structure",
    chooseComponent: "Select component", chooseClass: "Select class", chooseSubject: "Select subject",
    activityName: "Activity name", activityDate: "Activity date", activityMax: "Activity maximum marks",
    studentMarks: "Student Marks", student: "Student", admissionNo: "Admission No.",
    marksOutOf: "Marks", chooseClassHint: "Select a class to load enrolled students.",
    cancel: "Cancel", saveDraft: "Save as Draft", submitManager: "Submit to Approve",
    previewTitle: "Activity Preview", studentCount: "Students", totalMarks: "Total marks entered",
    noMarks: "No marks entered", close: "Close", absent: "Absent", excused: "Excused",
    semesterOne: "Semester 1", semesterTwo: "Semester 2", draftStatus: "Draft", submittedStatus: "Submitted", approvedStatus: "Approved", rejectedStatus: "Rejected",
    onlineRequired: "Internet connection is required to save or submit assessment activities. Your previously loaded activities remain available offline.",
    offlineCache: "Showing the last saved Continuous Assessment data from this device.",
    activityDateLabel: "Activity date", saveActivity: "Save Activity", enterMarks: "Enter Marks", marksEntryTitle: "Enter Student Marks", marksEntrySubtitle: "Enter marks for enrolled students, save as draft, or submit for approval.", marksSaved: "Student marks saved as Draft.", marksSubmitted: "Student marks submitted for approval.", fillAllMarks: "Enter marks or mark each student Absent / Excused before submitting.", creationOnlyHint: "Save the activity details first. Student mark entry opens after saving.",
    gradeFilter: "Grade", assessmentFilter: "Assessment", sectionFilter: "Section", allGrades: "All grades", allAssessments: "All assessments", allSections: "All sections", chooseGrade: "Select grade", sectionTabsHint: "Choose a section to load its students", attendance: "Attendance", present: "Present", absentMark: "Absent", excusedMark: "Excused", remarks: "Remarks", noSections: "No sections available for this grade", readOnlyDraft: "This activity has been returned to Draft. The teacher can now edit it and submit it again.",
  },
  so: {
    title: "Qiimaynta Joogtada ah", subtitle: "Hawlaha macallinka, gelinta dhibcaha iyo ansixinta Maamulaha", search: "Ku raadi magac / hawl", sortBy: "U kala saar magaca", nameAsc: "Magaca A–Z", nameDesc: "Magaca Z–A",
    refresh: "Cusboonaysii", newActivity: "Hawl Cusub", selectAll: "Dooro dhammaan kuwa la gudbiyey",
    selected: "la doortay", approveSelected: "Ansixi kuwa la doortay", processing: "Waa la shaqaynayaa...",
    select: "Dooro", activity: "Hawl", component: "Qaybta", class: "Fasalka",
    subject: "Maaddada", semester: "Semester", marks: "Dhibcaha", max: "Ugu badnaan", status: "Xaaladda",
    action: "Ficil", preview: "Eeg", edit: "Wax ka beddel", openToEdit: "Dib ugu fur wax-ka-beddel", openToEditConfirm: 'Ma dib ayaa loogu furayaa "{name}" si wax looga beddelo? Xaaladdiisu waxay noqonaysaa Qabyo si macallinku u saxo kadibna mar kale u gudbiyo.', reopenedToDraft: '"{name}" hadda waa Qabyo. Macallinku wuu sixi karaa kadibna mar kale ayuu gudbin karaa.', approve: "Ansixi", reject: "Diid",
    empty: "Wax hawlo Qiimayn Joogto ah ah lama helin.", reviewNote: "Faallo (ikhtiyaari)",
    reviewNoteHint: "Faallada waxaa lala kaydinayaa go'aanka ansixinta.",
    editActivity: "Wax ka beddel Hawsha Qiimaynta", createActivity: "Abuur Hawsha Qiimaynta",
    formSubtitle: "Deji faahfaahinta hawsha iyo dhibcaha ugu badan. Dhibcaha ardayda waxaad gelin doontaa tallaabo xigta.",
    structure: "Qaab-dhismeedka qiimaynta", chooseStructure: "Dooro qaab-dhismeed",
    chooseComponent: "Dooro qayb", chooseClass: "Dooro fasal", chooseSubject: "Dooro maaddo",
    activityName: "Magaca hawsha", activityDate: "Taariikhda hawsha", activityMax: "Dhibcaha ugu badan ee hawsha",
    studentMarks: "Dhibcaha Ardayda", student: "Arday", admissionNo: "Lambarka Ardayga",
    marksOutOf: "Dhibco", chooseClassHint: "Dooro fasal si ardayda diiwaangashan loo soo raro.",
    cancel: "Ka noqo", saveDraft: "Kaydi Qabyo", submitManager: "U gudbi Maamulaha",
    previewTitle: "Faahfaahinta Hawsha", studentCount: "Arday", totalMarks: "Wadarta dhibcaha la geliyey",
    noMarks: "Dhibco lama gelin", close: "Xir", absent: "Maqan", excused: "Fasax",
    semesterOne: "Semester 1", semesterTwo: "Semester 2", draftStatus: "Qabyo", submittedStatus: "La gudbiyey", approvedStatus: "La ansixiyey", rejectedStatus: "La diiday",
    onlineRequired: "Internet ayaa loo baahan yahay si loo kaydiyo ama loo gudbiyo hawlaha qiimaynta. Xogtii hore ee la soo raray offline way muuqanaysaa.",
    offlineCache: "Waxaa la muujinayaa xogtii ugu dambaysay ee Qiimaynta Joogtada ah ee qalabkan ku kaydsan.",
    activityDateLabel: "Taariikhda hawsha", saveActivity: "Kaydi Hawsha", enterMarks: "Geli Dhibcaha", marksEntryTitle: "Geli Dhibcaha Ardayda", marksEntrySubtitle: "Geli dhibcaha ardayda diiwaangashan, kaydi qabyo ahaan, ama u gudbi ansixin.", marksSaved: "Dhibcaha ardayda waxaa loo kaydiyey Qabyo.", marksSubmitted: "Dhibcaha ardayda waxaa loo gudbiyey ansixin.", fillAllMarks: "Geli dhibcaha ama arday kasta u calaamadee Maqan / Fasax ka hor gudbinta.", creationOnlyHint: "Marka hore kaydi faahfaahinta hawsha. Gelinta dhibcaha ardaydu waxay furmi doontaa kaydinta kadib.",
    gradeFilter: "Fasalka", assessmentFilter: "Qiimaynta", sectionFilter: "Qaybta", allGrades: "Dhammaan fasallada", allAssessments: "Dhammaan qiimaynta", allSections: "Dhammaan qaybaha", chooseGrade: "Dooro fasal", sectionTabsHint: "Dooro qayb si ardaydeeda loo soo bandhigo", attendance: "Xaadirinta", present: "Jooga", absentMark: "Maqan", excusedMark: "Fasax", remarks: "Faallo", noSections: "Qaybo kama jiraan fasalkan", readOnlyDraft: "Hawshan waxaa dib loogu celiyey Qabyo. Macallinku hadda wuu beddeli karaa kadibna mar kale ayuu gudbin karaa.",
  },
  am: {
    title: "ቀጣይነት ያለው ግምገማ", subtitle: "የመምህራን ተግባራት፣ የውጤት ማስገባት እና የሥራ አስኪያጅ ማጽደቅ", search: "በስም / ተግባር ፈልግ", sortBy: "በስም ደርድር", nameAsc: "ስም A–Z", nameDesc: "ስም Z–A",
    refresh: "አድስ", newActivity: "አዲስ ተግባር", selectAll: "ሁሉንም የተላኩ ምረጥ",
    selected: "ተመርጠዋል", approveSelected: "የተመረጡትን አጽድቅ", processing: "በሂደት ላይ...",
    select: "ምረጥ", activity: "ተግባር", component: "ክፍል", class: "ክፍል",
    subject: "ትምህርት", semester: "ሴሚስተር", marks: "ውጤት", max: "ከፍተኛ", status: "ሁኔታ",
    action: "ተግባር", preview: "ተመልከት", edit: "አስተካክል", openToEdit: "ለማስተካከል ክፈት", openToEditConfirm: '"{name}" ለማስተካከል እንደገና ይከፈት? መምህሩ እንዲያስተካክልና እንደገና እንዲልክ ሁኔታው ወደ ረቂቅ ይቀየራል።', reopenedToDraft: '"{name}" አሁን ረቂቅ ነው። መምህሩ ማስተካከልና እንደገና መላክ ይችላል።', approve: "አጽድቅ", reject: "ውድቅ አድርግ",
    empty: "ምንም ቀጣይነት ያለው የግምገማ ተግባር አልተገኘም።", reviewNote: "የግምገማ ማስታወሻ (አማራጭ)",
    reviewNoteHint: "ማስታወሻው ከውሳኔው ጋር ይቀመጣል።",
    editActivity: "የግምገማ ተግባር አስተካክል", createActivity: "የግምገማ ተግባር ፍጠር",
    formSubtitle: "የተግባሩን ዝርዝር እና ከፍተኛ ውጤት ያዘጋጁ። የተማሪ ውጤቶችን በሚቀጥለው ደረጃ ያስገባሉ።",
    structure: "የግምገማ መዋቅር", chooseStructure: "መዋቅር ይምረጡ",
    chooseComponent: "ክፍል ይምረጡ", chooseClass: "ክፍል ይምረጡ", chooseSubject: "ትምህርት ይምረጡ",
    activityName: "የተግባር ስም", activityDate: "የተግባር ቀን", activityMax: "የተግባሩ ከፍተኛ ውጤት",
    studentMarks: "የተማሪ ውጤቶች", student: "ተማሪ", admissionNo: "የመግቢያ ቁጥር",
    marksOutOf: "ውጤት", chooseClassHint: "የተመዘገቡ ተማሪዎችን ለመጫን ክፍል ይምረጡ።",
    cancel: "ሰርዝ", saveDraft: "በረቂቅ አስቀምጥ", submitManager: "ለሥራ አስኪያጅ ላክ",
    previewTitle: "የተግባር ዝርዝር", studentCount: "ተማሪዎች", totalMarks: "የገቡ ውጤቶች ድምር",
    noMarks: "ውጤት አልገባም", close: "ዝጋ", absent: "የለም", excused: "ፈቃድ አለው",
    semesterOne: "ሴሚስተር 1", semesterTwo: "ሴሚስተር 2", draftStatus: "ረቂቅ", submittedStatus: "ተልኳል", approvedStatus: "ጸድቋል", rejectedStatus: "ውድቅ ተደርጓል",
    onlineRequired: "የግምገማ ተግባሮችን ለማስቀመጥ ወይም ለመላክ የኢንተርኔት ግንኙነት ያስፈልጋል። ቀደም ሲል የተጫነ መረጃ ከመስመር ውጭ ይታያል።",
    offlineCache: "በዚህ መሣሪያ ላይ የተቀመጠው የመጨረሻ የቀጣይ ግምገማ መረጃ እየታየ ነው።",
    activityDateLabel: "የተግባር ቀን", saveActivity: "ተግባሩን አስቀምጥ", enterMarks: "ውጤት አስገባ", marksEntryTitle: "የተማሪ ውጤት አስገባ", marksEntrySubtitle: "ለተመዘገቡ ተማሪዎች ውጤት ያስገቡ፣ በረቂቅ ያስቀምጡ ወይም ለማጽደቅ ይላኩ።", marksSaved: "የተማሪ ውጤቶች በረቂቅ ተቀምጠዋል።", marksSubmitted: "የተማሪ ውጤቶች ለማጽደቅ ተልከዋል።", fillAllMarks: "ከመላክዎ በፊት ውጤት ያስገቡ ወይም እያንዳንዱን ተማሪ ቀሪ / ፈቃድ ያለው ብለው ይምረጡ።", creationOnlyHint: "መጀመሪያ የተግባሩን ዝርዝር ያስቀምጡ። የተማሪ ውጤት ማስገቢያ ከተቀመጠ በኋላ ይከፈታል።",
    gradeFilter: "ክፍል", assessmentFilter: "ግምገማ", sectionFilter: "ክፍል ክፍል", allGrades: "ሁሉም ክፍሎች", allAssessments: "ሁሉም ግምገማዎች", allSections: "ሁሉም ክፍሎች", chooseGrade: "ክፍል ይምረጡ", sectionTabsHint: "ተማሪዎቹን ለማሳየት ክፍል ይምረጡ", attendance: "መገኘት", present: "ተገኝቷል", absentMark: "የለም", excusedMark: "ፈቃድ", remarks: "አስተያየት", noSections: "ለዚህ ክፍል ክፍሎች የሉም", readOnlyDraft: "ይህ ተግባር ወደ ረቂቅ ተመልሷል። መምህሩ አሁን ማስተካከልና እንደገና መላክ ይችላል።",
  },
};

/* =========================================================
   COMPONENT
========================================================= */


/* =========================================================
   FORMAL EXAM ENTRY (INLINE MODULE)
   Kept inside exam.tsx so mark entry is not routed through the
   standalone Exam Results page. The standalone page remains read-only.
========================================================= */
namespace FormalExamEntryModule {
/* =========================================================
   TYPES (MATCHED TO DB SCHEMA)
========================================================= */

type Status = "draft" | "submitted" | "approved" | "published" | "locked";
type ReportScope = "section" | "grade";
type ReportPeriod = "sem1" | "sem2" | "annual";

interface Exam {
  id: string;
  school_id: string;
  exam_name: string;
  exam_type?: string | null;
  exam_date?: string | null;
  school_branch_id?: string | null;
  academic_year?: string | null;
  term?: string | null;
  grade?: string | null;
  max_marks: number;
  passing_marks?: number | null;
  results_published?: boolean;
  class_id?: string | null;
  subject_id: string;
  teacher_id?: string | null;
  results_status?: string | null;
  assessment_structure_id?: string | null;
  assessment_semester?: number | null;
}

interface Student {
  id: string;
  school_id: string;
  admission_number?: string | null;
  first_name: string;
  last_name: string;
  second_name?: string | null;
  status?: string | null;
}

interface ExamResult {
  id: string;
  school_id?: string | null;
  exam_id: string;
  student_id: string;
  subject_id: string;
  marks: number | null;
  grade?: string | null;
  remarks?: string | null;
  percentage?: number | null;
  result_status: Status;
  is_absent?: boolean;
  is_excused?: boolean;
  rank?: number | null;
  entered_by?: string | null;
  updated_by?: string | null;
}

interface Assignment {
  id: string;
  class_id: string;
  subject_id: string;
  academic_year?: string | null;
  school_branch_id?: string | null;
}

interface ClassInfo {
  id: string;
  class_name: string;
  grade?: string | null;
  section?: string | null;
  school_branch_id?: string | null;
}

interface SchoolBranch {
  id: string;
  branch_name: string;
}

interface SubjectInfo {
  id: string;
  subject_name: string;
  subject_code?: string | null;
}

interface GradeSubjectLink {
  id?: string;
  school_id: string;
  grade: string;
  subject_id: string;
}

interface AssessmentComponentRow {
  id: string;
  structure_id?: string;
  component_name: string;
  component_code?: string | null;
  max_marks: number;
  sort_order: number;
}

interface StudentAssessmentScoreRow {
  id?: string;
  school_id: string;
  structure_id: string;
  component_id: string;
  student_id: string;
  class_id: string;
  subject_id: string;
  semester: number;
  marks: number | null;
  is_absent: boolean;
  is_excused: boolean;
  result_status: Status;
  remarks?: string | null;
}

interface GradeScaleRow {
  id: string;
  grade_label: string;
  min_percentage: number;
  max_percentage: number;
  grade_description?: string | null;
  sort_order: number;
}

interface Membership {
  student_id: string;
  class_id: string;
}

interface Review {
  id: string;
  exam_id: string;
  class_id: string;
  action: string;
  note?: string | null;
  acted_by?: string | null;
  acted_at: string;
}

interface PendingResult {
  type: "save-result";
  payload: ExamResult;
}

interface SubjectBreakdownItem {
  subject: SubjectInfo;
  compDetails: Array<{
    component: AssessmentComponentRow;
    filled: boolean;
    marks: number | null;
    isAbsent: boolean;
    isExcused: boolean;
  }>;
  filledCount: number;
  totalComponents: number;
  missingComponents: Array<{
    component: AssessmentComponentRow;
    filled: boolean;
    marks: number | null;
    isAbsent: boolean;
    isExcused: boolean;
  }>;
  enteredMarksSum: number;
  pct: number | null;
  gradeLabel: string;
}

interface StudentGradeMatrixItem {
  student: Student;
  subjectBreakdowns: SubjectBreakdownItem[];
  totalFilledSlots: number;
  totalPossibleSlots: number;
  totalMissingSlots: number;
  overallAvg: number | null;
  overallGrade: string;
}
// ▲ DHIG HALKAN (ka hor function Exams) ▲
interface FormalExamPanelProps {
  exams: any[];
  classes: any[];
  subjects: any[];
  students: any[];
  isDark?: boolean;
  onSaveFormalMarks?: (payload: {
    examId: string;
    classId: string;
    subjectId: string;
    marks: Record<string, number | "">;
  }) => Promise<void> | void;
}

function FormalExamPanel({
  exams,
  classes,
  subjects,
  students,
  isDark = true,
  onSaveFormalMarks,
}: FormalExamPanelProps) {
  const [selectedExamId, setSelectedExamId] = React.useState<string>(
    exams[0]?.id ? String(exams[0].id) : ""
  );
  const [selectedClassId, setSelectedClassId] = React.useState<string>(
    classes[0]?.id ? String(classes[0].id) : ""
  );
  const [selectedSubjectId, setSelectedSubjectId] = React.useState<string>(
    subjects[0]?.id ? String(subjects[0].id) : ""
  );
  const [searchQuery, setSearchQuery] = React.useState("");
  const [marks, setMarks] = React.useState<Record<string, number | "">>({});
  const [saving, setSaving] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!selectedExamId && exams[0]?.id) {
      setSelectedExamId(String(exams[0].id));
    }
    if (!selectedClassId && classes[0]?.id) {
      setSelectedClassId(String(classes[0].id));
    }
    if (!selectedSubjectId && subjects[0]?.id) {
      setSelectedSubjectId(String(subjects[0].id));
    }
  }, [exams, classes, subjects, selectedExamId, selectedClassId, selectedSubjectId]);

  const filteredStudents = React.useMemo(() => {
    return students.filter((st) => {
      const matchesClass = selectedClassId
        ? String(st.class_id ?? st.classId ?? "") === selectedClassId
        : true;
      const fullName = String(st.full_name ?? st.name ?? "").toLowerCase();
      const studentCode = String(st.student_code ?? st.roll_no ?? st.id ?? "").toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q || fullName.includes(q) || studentCode.includes(q);
      return matchesClass && matchesSearch;
    });
  }, [students, selectedClassId, searchQuery]);

  const activeExam = React.useMemo(
    () => exams.find((ex) => String(ex.id) === selectedExamId),
    [exams, selectedExamId]
  );

  const maxScore = Number(activeExam?.max_score ?? activeExam?.total_marks ?? 100);

  const handleMarkChange = (studentId: string, rawValue: string) => {
    setStatusMessage(null);
    if (rawValue === "") {
      setMarks((prev) => ({ ...prev, [studentId]: "" }));
      return;
    }

    const parsed = Number(rawValue);
    if (Number.isNaN(parsed)) return;

    const clamped = Math.max(0, Math.min(maxScore, parsed));
    setMarks((prev) => ({ ...prev, [studentId]: clamped }));
  };

  const handleSave = async () => {
    if (!selectedExamId || !selectedSubjectId) {
      setStatusMessage("Fadlan dooro imtixaanka iyo maaddada.");
      return;
    }

    try {
      setSaving(true);
      setStatusMessage(null);
      if (onSaveFormalMarks) {
        await onSaveFormalMarks({
          examId: selectedExamId,
          classId: selectedClassId,
          subjectId: selectedSubjectId,
          marks,
        });
      }
      setStatusMessage("Dhibcaha Formal Exam si guul leh ayaa loo kaydiyey.");
    } catch {
      setStatusMessage("Khalad ayaa dhacay intii la kaydinayey dhibcaha.");
    } finally {
      setSaving(false);
    }
  };

  const surfaceClass = isDark
    ? "bg-slate-900/75 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-900";

  const controlClass = isDark
    ? "bg-slate-950/80 border-slate-700 text-slate-100 focus:border-cyan-400"
    : "bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-500";

    return (
    <div className={`rounded-2xl border p-4 sm:p-5 backdrop-blur-md ${surfaceClass}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div>
          <label className="block text-xs font-medium mb-1 opacity-80">Exam</label>
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${controlClass}`}
          >
            {exams.length === 0 && <option value="">Ma jiraan exams</option>}
            {exams.map((ex) => (
              <option key={ex.id} value={String(ex.id)}>
                {ex.name ?? ex.title ?? `Exam #${ex.id}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1 opacity-80">Class / Section</label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${controlClass}`}
          >
            {classes.length === 0 && <option value="">Dhammaan fasallada</option>}
            {classes.map((cls) => (
              <option key={cls.id} value={String(cls.id)}>
                {cls.name ?? cls.title ?? `Class #${cls.id}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1 opacity-80">Subject</label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${controlClass}`}
          >
            {subjects.length === 0 && <option value="">Ma jiraan maaddooyin</option>}
            {subjects.map((sub) => (
              <option key={sub.id} value={String(sub.id)}>
                {sub.name ?? sub.title ?? `Subject #${sub.id}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1 opacity-80">Search Student</label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Magaca ama ID-ga ardayga..."
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${controlClass}`}
          />
        </div>
      </div>

      {statusMessage && (
        <div className="mb-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-cyan-300">
          {statusMessage}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-800/80">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className={isDark ? "bg-slate-950/80 text-slate-300" : "bg-slate-100 text-slate-700"}>
              <th className="py-2.5 px-3 font-semibold">#</th>
              <th className="py-2.5 px-3 font-semibold">Student Name</th>
              <th className="py-2.5 px-3 font-semibold">ID</th>
              <th className="py-2.5 px-3 font-semibold w-36">Score (Max {maxScore})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 px-3 text-center opacity-70">
                  Arday lama helin xulashadan.
                </td>
              </tr>
            ) : (
              filteredStudents.map((st, idx) => {
                const stId = String(st.id);
                const currentVal = marks[stId] ?? "";
                return (
                  <tr key={stId} className={isDark ? "hover:bg-slate-800/40" : "hover:bg-slate-50"}>
                    <td className="py-2.5 px-3 opacity-75">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-medium">
                      {st.full_name ?? st.name ?? `Student #${st.id}`}
                    </td>
                    <td className="py-2.5 px-3 opacity-75">
                      {st.student_code ?? st.roll_no ?? st.id}
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        min={0}
                        max={maxScore}
                        step="any"
                        value={currentVal}
                        onChange={(e) => handleMarkChange(stId, e.target.value)}
                        placeholder={`0 - ${maxScore}`}
                        className={`w-28 rounded-lg border px-2.5 py-1.5 text-sm outline-none ${controlClass}`}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs opacity-75">
          Ardayda muuqata: <strong>{filteredStudents.length}</strong> | Dhibcaha la qoray:{" "}
          <strong>
            {Object.values(marks).filter((v) => v !== "" && v !== undefined).length}
          </strong>
        </span>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold px-4 py-2 text-sm transition"
        >
          {saving ? "Kaydinaya..." : "Save Formal Marks"}
        </button>
      </div>
    </div>
  );
}
/* =========================================================
   CONSTANTS + HELPERS
========================================================= */

const CACHE_KEY = "maamulx_exam_results_cache_v3";
const QUEUE_KEY = "maamulx_exam_results_queue_v1";
const PROFILE_CACHE_KEY = "maamulx_exam_results_profile_v1";

const STATUS_ORDER: Status[] = ["draft", "submitted", "approved", "published", "locked"];

const statusRank = (status?: string | null) =>
  Math.max(0, STATUS_ORDER.indexOf((status as Status) || "draft"));

const minStatus = (list: (string | null | undefined)[]): Status =>
  list.length ? STATUS_ORDER[Math.min(...list.map(statusRank))] : "draft";

const TRANSITIONS = {
  approve: { from: "submitted", to: "approved", log: "approved" },
  reject: { from: "submitted", to: "draft", log: "rejected" },
  publish: { from: "approved", to: "published", log: "published" },
  lock: { from: "published", to: "locked", log: "locked" },
  // Unlock only moves locked results back to published.
  unlock: { from: "locked", to: "published", log: "unlocked" },
  // Managers and School Owners can reopen approved/published results for correction.
  openApproved: { from: "approved", to: "draft", log: "opened_for_update" },
  openPublished: { from: "published", to: "draft", log: "opened_for_update" },
} as const;

const calculatePercentage = (marks: number, maxMarks: number) => {
  if (!maxMarks || maxMarks <= 0) return 0;
  return Math.min(100, Math.max(0, (marks / maxMarks) * 100));
};

const computeRankMap = (rows: ExamResult[]) => {
  const ranked = rows
    .filter((r) => r.marks !== null || r.is_absent || r.is_excused)
    .sort((a, b) => {
      const am = a.is_absent || a.is_excused ? 0 : Number(a.marks || 0);
      const bm = b.is_absent || b.is_excused ? 0 : Number(b.marks || 0);
      return bm - am;
    });
  const map = new Map<string, number>();
  let rank = 0;
  let previous: number | null = null;
  ranked.forEach((r, index) => {
    const currentMarks = r.is_absent || r.is_excused ? 0 : Number(r.marks || 0);
    if (previous === null || currentMarks !== previous) {
      rank = index + 1;
      previous = currentMarks;
    }
    map.set(r.student_id, rank);
  });
  return map;
};

const getStored = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const saveStored = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Local cache could not be saved:", error);
  }
};

const makeId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const esc = (v: unknown) =>
  String(v ?? "").replace(
    /[&<>"]/g,
    (c) =>
      (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<
          string,
          string
        >
      )[c]
  );

/* =========================================================
   TRANSLATIONS
========================================================= */

const translations: Record<string, Record<string, string>> = {
  en: {
    title: "Exam Results",
    subtitle: "Enter, review, approve and publish student examination results",
    students: "Students",
    entered: "Entered",
    average: "Average",
    selectExam: "Select examination",
    section: "Section",
    search: "Search students...",
    admission: "Admission No.",
    student: "Student Name",
    marks: "Marks",
    percentage: "Percentage",
    grade: "Grade",
    rank: "Rank",
    remarks: "Remarks",
    remarksPlaceholder: "Optional remark",
    absent: "Absent",
    excused: "Excused",
    absShort: "Abs",
    excShort: "Exc",
    save: "Save Draft",
    submit: "Submit for Review",
    approve: "Approve",
    reject: "Reject",
    publish: "Publish Results",
    lock: "Lock Results",
    print: "Print Results",
    exportCsv: "Export CSV",
    refresh: "Refresh",
    refreshing: "Refreshing...",
    noExams: "No examinations found.",
    noStudents: "No students found for this section.",
    noSections: "No sections available for this examination.",
    noAssignments: "No examinations match your assigned classes and subjects.",
    loading: "Loading examination results...",
    offline: "Offline mode",
    online: "Online",
    saved: "Results saved.",
    savedOffline:
      "You are offline — results were saved on this device and will sync automatically.",
    submittedMessage: "Results submitted for review.",
    approvedMessage: "Results approved.",
    rejectedMessage: "Results returned to the teacher for correction.",
    publishedMessage: "Results published.",
    lockedMessage: "Results locked.",
    error: "Something went wrong.",
    maxMarks: "Maximum marks",
    passingMarks: "Passing marks",
    examDate: "Exam date",
    class: "Class",
    subject: "Subject",
    status: "Status",
    all: "All",
    draft: "Draft",
    submittedStatus: "Submitted",
    approvedStatus: "Approved",
    publishedStatus: "Published",
    locked: "Locked",
    noPermission: "You do not have permission to access this page.",
    marksInvalid: "Marks must be between 0 and the maximum marks.",
    incomplete:
      "Enter marks (or mark absent/excused) for every student before submitting.",
    onlineRequired: "An internet connection is required for this action.",
    nothingToUpdate:
      "Nothing to update — the results are not in the expected status.",
    waitingTeacher: "Waiting for the subject teacher to submit these results.",
    submittedWaiting: "Submitted — waiting for review. Marks cannot be edited.",
    approvedWaiting: "Approved — ready to be published.",
    publishedInfo: "Published. Lock the results to prevent any further change.",
    lockedInfo: "These results are locked and cannot be changed.",
    returnedTitle: "Returned for correction",
    rejectTitle: "Return results for correction",
    rejectReason: "Reason (the teacher will see it)",
    reasonRequired: "Please enter a reason.",
    cancel: "Cancel",
    lastAction: "Last action",
    actionSubmitted: "Submitted",
    actionApproved: "Approved",
    actionRejected: "Returned",
    actionPublished: "Published",
    actionLocked: "Locked",
    passed: "Passed",
    failed: "Failed",
    highest: "Highest",
    lowest: "Lowest",
    resultSummary: "Result Summary",
    resultsTab: "Results",
    gradeReport: "Grade Report",
    examReportsTab: "Exam Reports",
    printAllInSection: "All Students in 1 Section",
    printAllInGrade: "All Students in Grade",
    bulkReportsHint:
      "Print Semester 1, Semester 2, or Annual (Course, Sem 1, Sem 2, Average) reports for 1 section or an entire grade.",
    totalReportSheets: "Report Sheets Ready",
    sectionsIncluded: "Sections Included",
    max: "Maximum",
    preview: "Preview", complete: "Complete", missing: "Missing", close: "Close",
    assessmentSlotsFilled: "Assessment Slots Filled", missingAssessments: "Missing Assessments",
    semesterAverageGrade: "Semester Average / Grade", enteredLabel: "Entered",
    studentGradeReport: "Student Grade Report", academicYearSemester: "Academic Year / Semester",
    overallAverageGrade: "Overall Average / Grade", allSubjectMarksEntered: "All subject component marks entered",
    reportIncomplete: "Semester report is incomplete", noAdmissionNumber: "No admission number",
    printSemester: "Print Semester", semesterLabel: "Semester", subjectLabel: "Subject", totalLabel: "Total",
    statusLabel: "Status", subjectsLabel: "Subjects", assessmentComponentsLabel: "assessment components",
    subjectsEnteredMissing: "Subjects (Entered / Missing)", assessmentFilled: "Assessment Filled",
    missingCount: "missing", gradeCourses: "Grade Courses", printSemesterOne: "Print Semester 1",
    printSemesterTwo: "Print Semester 2", printAnnual: "Print Annual (Sem 1 + Sem 2 Avg)",
    classTeacher: "Class Teacher", academicCoordinator: "Academic Coordinator", principalDirector: "Principal / Director",
    studentLabel: "Student", admissionNoLabel: "Admission No", classLabel: "Class", gradeLabel: "Grade",
    overallAverage: "Overall Average", overallGrade: "Overall Grade", assessmentCompleteHint: "All subject component marks entered",
    printUnavailable: "Print is unavailable until every subject has a mark for every assessment component in Semester",
    missingMarksHint: "Missing, absent, and excused marks are not automatically treated as zero.",
  },
  so: {
    title: "Natiijooyinka Imtixaanka",
    subtitle: "Geli, hubi, ansixi oo daabac natiijooyinka ardayda",
    students: "Ardayda",
    entered: "La geliyey",
    average: "Celceliska",
    selectExam: "Dooro imtixaan",
    section: "Section",
    search: "Raadi arday...",
    admission: "Lambarka Ardayga",
    student: "Magaca Ardayga",
    marks: "Dhibcaha",
    percentage: "Boqolleyda",
    grade: "Darajada",
    rank: "Kala sarreynta",
    remarks: "Faallo",
    remarksPlaceholder: "Faallo (ikhtiyaar)",
    absent: "Maqan",
    excused: "Cudur-daar",
    absShort: "Maq",
    excShort: "Cud",
    save: "Kaydi Draft",
    submit: "U Gudbi Hubin",
    approve: "Ansixi",
    reject: "Diid",
    publish: "Daabac Natiijooyinka",
    lock: "Xir Natiijooyinka",
    print: "Daabac",
    exportCsv: "Dhoofi CSV",
    refresh: "Cusboonaysii",
    refreshing: "Waa la cusboonaysiinayaa...",
    noExams: "Wax imtixaan ah lama helin.",
    noStudents: "Section-kan arday lagama helin.",
    noSections: "Imtixaankan section laguma helin.",
    noAssignments:
      "Imtixaan ku habboon fasallada iyo maaddooyinka laguu xilsaaray lama helin.",
    loading: "Waxaa la soo rarayaa natiijooyinka...",
    offline: "Internet ma jiro",
    online: "Online",
    saved: "Natiijooyinka waa la kaydiyey.",
    savedOffline:
      "Internet ma jiro — natiijooyinka waxaa lagu kaydiyey qalabkan, waana la synchronize-gareynayaa si toos ah.",
    submittedMessage: "Natiijooyinka waxaa loo gudbiyey hubin.",
    approvedMessage: "Natiijooyinka waa la ansixiyey.",
    rejectedMessage:
      "Natiijooyinka waxaa loogu celiyey macallinka sixid awgeed.",
    publishedMessage: "Natiijooyinka waa la daabacay.",
    lockedMessage: "Natiijooyinka waa la xiray.",
    error: "Khalad ayaa dhacay.",
    maxMarks: "Dhibcaha ugu badan",
    passingMarks: "Dhibcaha lagu gudbo",
    examDate: "Taariikhda imtixaanka",
    class: "Fasal",
    subject: "Maaddo",
    status: "Xaalad",
    all: "Dhammaan",
    draft: "Draft",
    submittedStatus: "La soo gudbiyey",
    approvedStatus: "La ansixiyey",
    publishedStatus: "La daabacay",
    locked: "Xiran",
    noPermission: "Ma lihid oggolaanshaha boggan.",
    marksInvalid:
      "Dhibcuhu waa inay u dhexeeyaan 0 iyo dhibcaha ugu badan.",
    incomplete:
      "Geli dhibcaha (ama calaamadee maqan/cudur-daar) arday kasta kahor intaadan gudbin.",
    onlineRequired: "Ficilkan waxaa loo baahan yahay internet.",
    nothingToUpdate:
      "Wax lagu cusboonaysiiyo ma jiraan — natiijooyinku ma ahan xaaladda la rabay.",
    waitingTeacher:
      "Waxaa la sugayaa macallinka maaddada inuu gudbiyo natiijooyinkan.",
    submittedWaiting:
      "La gudbiyey — waxay sugaysaa hubin. Dhibcaha lama beddeli karo.",
    approvedWaiting: "La ansixiyey — diyaar u ah daabacaad.",
    publishedInfo: "La daabacay. Xir natiijooyinka si aan wax loo beddelin.",
    lockedInfo: "Natiijooyinkan waa xiran yihiin lamana beddeli karo.",
    returnedTitle: "Loogu celiyey sixid",
    rejectTitle: "U celi natiijooyinka sixid",
    rejectReason: "Sababta (macallinku wuu arkayaa)",
    reasonRequired: "Fadlan qor sabab.",
    cancel: "Jooji",
    lastAction: "Ficilkii ugu dambeeyey",
    actionSubmitted: "La gudbiyey",
    actionApproved: "La ansixiyey",
    actionRejected: "La celiyey",
    actionPublished: "La daabacay",
    actionLocked: "La xiray",
    passed: "Gudbay",
    failed: "Dhacay",
    highest: "Ugu sarreeya",
    lowest: "Ugu hooseeya",
    resultSummary: "Soo koobidda natiijooyinka",
    resultsTab: "Natiijooyinka",
    gradeReport: "Grade Report",
    examReportsTab: "Exam Reports",
    printAllInSection: "Dhammaan Ardayda 1 Section",
    printAllInGrade: "Dhammaan Ardayda Grade-ka",
    bulkReportsHint:
      "Hal mar daabac warbixinta Semester 1, Semester 2, ama Annual (Course, Sem 1, Sem 2, Average) ee 1 section ama grade-ka oo dhan.",
    totalReportSheets: "Warbixinada Diyaarsan",
    sectionsIncluded: "Sections-ka Ku Jira",
    max: "U.badnan",
    preview: "Hordhac", complete: "Dhammaystiran", missing: "Dhiman", close: "Xir",
    assessmentSlotsFilled: "Qiimaymaha la geliyey", missingAssessments: "Qiimaymaha dhiman",
    semesterAverageGrade: "Celceliska / Darajada Semester-ka", enteredLabel: "La geliyey",
    studentGradeReport: "Warbixinta Darajada Ardayga", academicYearSemester: "Sanad-dugsiyeedka / Semester-ka",
    overallAverageGrade: "Celceliska Guud / Darajada", allSubjectMarksEntered: "Dhammaan dhibcaha qaybaha maaddooyinka waa la geliyey",
    reportIncomplete: "Warbixinta semester-ku ma dhammaystirna", noAdmissionNumber: "Lambar arday ma jiro",
    printSemester: "Daabac Semester", semesterLabel: "Semester", subjectLabel: "Maaddo", totalLabel: "Wadar",
    statusLabel: "Xaalad", subjectsLabel: "Maaddooyin", assessmentComponentsLabel: "qaybood oo qiimayn ah",
    subjectsEnteredMissing: "Maaddooyinka (La geliyey / Dhiman)", assessmentFilled: "Qiimaymaha la buuxiyey",
    missingCount: "way dhiman yihiin", gradeCourses: "Maaddooyinka Grade-ka", printSemesterOne: "Daabac Semester 1",
    printSemesterTwo: "Daabac Semester 2", printAnnual: "Daabac Sanadlaha (Celceliska Sem 1 + Sem 2)",
    classTeacher: "Macallinka Fasalka", academicCoordinator: "Isuduwaha Waxbarashada", principalDirector: "Maamule / Agaasime",
    studentLabel: "Arday", admissionNoLabel: "Lambarka Ardayga", classLabel: "Fasal", gradeLabel: "Grade",
    overallAverage: "Celceliska Guud", overallGrade: "Darajada Guud", assessmentCompleteHint: "Dhammaan dhibcaha qaybaha maaddooyinka waa la geliyey",
    printUnavailable: "Daabacaaddu ma shaqaynayso ilaa maaddo kasta laga geliyo dhammaan qaybaha qiimaynta ee Semester",
    missingMarksHint: "Dhibcaha maqan, maqnaanshaha iyo cudur-daarka si toos ah looguma xisaabiyo eber.",
  },
  am: {
    title: "የፈተና ውጤቶች",
    subtitle: "የተማሪዎችን የፈተና ውጤት ያስገቡ፣ ይገምግሙ፣ ያጽድቁ እና ያትሙ",
    students: "ተማሪዎች",
    entered: "የገባ",
    average: "አማካይ",
    selectExam: "ፈተና ይምረጡ",
    section: "ሴክሽን",
    search: "ተማሪ ፈልግ...",
    admission: "የተማሪ ቁጥር",
    student: "የተማሪ ስም",
    marks: "ነጥብ",
    percentage: "መቶኛ",
    grade: "ደረጃ",
    rank: "ደረጃ",
    remarks: "አስተያየት",
    remarksPlaceholder: "አስተያየት",
    absent: "ቀሪ",
    excused: "ምክንያት ያለው",
    absShort: "ቀሪ",
    excShort: "ምክ",
    save: "ረቂቅ አስቀምጥ",
    submit: "ለግምገማ አስገባ",
    approve: "አጽድቅ",
    reject: "መልስ",
    publish: "ውጤቱን አትም",
    lock: "ውጤቱን ቆልፍ",
    print: "አትም",
    exportCsv: "CSV ላክ",
    refresh: "አድስ",
    refreshing: "በማደስ ላይ...",
    noExams: "ምንም ፈተና አልተገኘም።",
    noStudents: "በዚህ ሴክሽን ተማሪ አልተገኘም።",
    noSections: "ለዚህ ፈተና ሴክሽን አልተገኘም።",
    noAssignments: "ከተመደቡት ክፍሎች እና ትምህርቶች ጋር የሚዛመድ ፈተና የለም።",
    loading: "ውጤቶች በመጫን ላይ...",
    offline: "ኢንተርኔት የለም",
    online: "Online",
    saved: "ውጤቶች ተቀምጠዋል።",
    savedOffline: "ከመስመር ውጭ ነዎት — ውጤቶች በመሳሪያው ተቀምጠዋል።",
    submittedMessage: "ውጤቶች ለግምገማ ቀርበዋል።",
    approvedMessage: "ውጤቶች ጸድቀዋል።",
    rejectedMessage: "ውጤቶች ለማስተካከል ተመልሰዋል።",
    publishedMessage: "ውጤቶች ታትመዋል።",
    lockedMessage: "ውጤቶች ተቆልፈዋል።",
    error: "ስህተት ተፈጥሯል።",
    maxMarks: "ከፍተኛ ነጥብ",
    passingMarks: "ለማለፍ የሚያስፈልግ",
    examDate: "የፈተና ቀን",
    class: "ክፍል",
    subject: "ትምህርት",
    status: "ሁኔታ",
    all: "ሁሉም",
    draft: "ረቂቅ",
    submittedStatus: "የቀረበ",
    approvedStatus: "የጸደቀ",
    publishedStatus: "የታተመ",
    locked: "የተቆለፈ",
    noPermission: "ይህን ገጽ ለመጠቀም ፈቃድ የለዎትም።",
    marksInvalid: "ነጥብ ከ0 እስከ ከፍተኛ ነጥብ መሆን አለበት።",
    incomplete: "ከማስገባትዎ በፊት ለእያንዳንዱ ተማሪ ነጥብ ያስገቡ።",
    onlineRequired: "ለዚህ ተግባር ኢንተርኔት ያስፈልጋል።",
    nothingToUpdate: "የሚዘመን ነገር የለም።",
    waitingTeacher: "የትምህርቱ መምህር ውጤቱን እስኪያስገባ ይጠበቃል።",
    submittedWaiting: "ቀርቧል — በግምገማ ላይ ነው።",
    approvedWaiting: "ጸድቋል — ለህትመት ዝግጁ ነው።",
    publishedInfo: "ታትሟል።",
    lockedInfo: "ተቆልፏል።",
    returnedTitle: "ለማስተካከል ተመልሷል",
    rejectTitle: "ውጤት መልስ",
    rejectReason: "ምክንያት",
    reasonRequired: "እባክዎ ምክንያት ያስገቡ።",
    cancel: "ሰርዝ",
    lastAction: "የመጨረሻ እርምጃ",
    actionSubmitted: "ቀርቧል",
    actionApproved: "ጸድቋል",
    actionRejected: "ተመልሷል",
    actionPublished: "ታትሟል",
    actionLocked: "ተቆልፏል",
    passed: "አልፏል",
    failed: "ወድቋል",
    highest: "ከፍተኛ",
    lowest: "ዝቅተኛ",
    resultSummary: "የውጤት ማጠቃለያ",
    resultsTab: "ውጤቶች",
    gradeReport: "የደረጃ ሪፖርት",
    examReportsTab: "የፈተና ሪፖርቶች",
    printAllInSection: "በ1 ሴክሽን ያሉ ተማሪዎች",
    printAllInGrade: "በደረጃው ያሉ ተማሪዎች",
    bulkReportsHint: "ሴሚስተር 1፣ ሴሚስተር 2 ወይም አመታዊ ሪፖርት በአንድ ጊዜ ያትሙ።",
    totalReportSheets: "ዝግጁ ሪፖርቶች",
    sectionsIncluded: "ሴክሽኖች",
    max: "ከፍተኛ",
    preview: "ቅድመ እይታ", complete: "ተጠናቋል", missing: "የጎደለ", close: "ዝጋ",
    assessmentSlotsFilled: "የተሞሉ የግምገማ ክፍሎች", missingAssessments: "የጎደሉ ግምገማዎች",
    semesterAverageGrade: "የሴሚስተር አማካይ / ደረጃ", enteredLabel: "የገባ",
    studentGradeReport: "የተማሪ ውጤት ሪፖርት", academicYearSemester: "የትምህርት ዓመት / ሴሚስተር",
    overallAverageGrade: "አጠቃላይ አማካይ / ደረጃ", allSubjectMarksEntered: "ሁሉም የትምህርት ክፍል ነጥቦች ገብተዋል",
    reportIncomplete: "የሴሚስተር ሪፖርቱ አልተጠናቀቀም", noAdmissionNumber: "የተማሪ ቁጥር የለም",
    printSemester: "ሴሚስተርን አትም", semesterLabel: "ሴሚስተር", subjectLabel: "ትምህርት", totalLabel: "ድምር",
    statusLabel: "ሁኔታ", subjectsLabel: "ትምህርቶች", assessmentComponentsLabel: "የግምገማ ክፍሎች",
    subjectsEnteredMissing: "ትምህርቶች (የገባ / የጎደለ)", assessmentFilled: "የተሞሉ ግምገማዎች",
    missingCount: "የጎደሉ", gradeCourses: "የደረጃ ትምህርቶች", printSemesterOne: "ሴሚስተር 1 አትም",
    printSemesterTwo: "ሴሚስተር 2 አትም", printAnnual: "ዓመታዊ አትም (የሴሚስተር 1 + 2 አማካይ)",
    classTeacher: "የክፍል መምህር", academicCoordinator: "የትምህርት አስተባባሪ", principalDirector: "ዋና አስተዳዳሪ / ዳይሬክተር",
    studentLabel: "ተማሪ", admissionNoLabel: "የተማሪ ቁጥር", classLabel: "ክፍል", gradeLabel: "ደረጃ",
    overallAverage: "አጠቃላይ አማካይ", overallGrade: "አጠቃላይ ደረጃ", assessmentCompleteHint: "ሁሉም የትምህርት ክፍል ነጥቦች ገብተዋል",
    printUnavailable: "በሴሚስተር ውስጥ ለእያንዳንዱ ትምህርት ሁሉም የግምገማ ክፍሎች ነጥብ እስኪገባ ድረስ ማተም አይቻልም",
    missingMarksHint: "የጎደሉ፣ የቀሩ እና ምክንያት ያላቸው ነጥቦች በራስ-ሰር ዜሮ አይቆጠሩም።",
  },
};

/* =========================================================
   ASSESSMENT FILLED POPUP MODAL PREVIEW (EACH STUDENT)
========================================================= */

function StudentAssessmentPreviewModal({
  matrixItem,
  semester,
  components,
  totalAssessmentMax,
  classNameLabel,
  darkMode,
  lang,
  onClose,
}: {
  matrixItem: StudentGradeMatrixItem;
  semester: number;
  components: AssessmentComponentRow[];
  totalAssessmentMax: number;
  classNameLabel: string;
  darkMode: boolean;
  lang: Record<string, string>;
  onClose: () => void;
}) {
  const isDark = darkMode;
  const shell = isDark
    ? "bg-[#111827] text-slate-100 border-slate-700"
    : "bg-white text-slate-800 border-slate-200";
  const muted = isDark ? "text-slate-400" : "text-slate-500";

  const studentFullName = [
    matrixItem.student.first_name,
    matrixItem.student.second_name,
    matrixItem.student.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="fixed top-0 right-0 bottom-0 left-0 md:left-64 z-[75] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5">
      <div
        className={`${shell} flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-inherit p-4 sm:p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <BarChart3 size={20} className="text-blue-500" />
              {lang.preview} — {studentFullName}
            </h2>
            <p className={`mt-1 text-xs ${muted}`}>
              {classNameLabel} · {lang.semesterLabel} {semester} · {lang.enteredLabel}:{" "}
              {matrixItem.totalFilledSlots}/{matrixItem.totalPossibleSlots} · {lang.missing}:{" "}
              {matrixItem.totalMissingSlots}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg p-2 ${muted}`}
            aria-label={lang.close}
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.assessmentSlotsFilled}</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {matrixItem.totalFilledSlots} / {matrixItem.totalPossibleSlots}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.missingAssessments}</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-amber-500">
                {matrixItem.totalMissingSlots}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.semesterAverageGrade}</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {matrixItem.overallAvg !== null
                  ? `${matrixItem.overallAvg}%`
                  : "—"}{" "}
                <span className="text-blue-500">{matrixItem.overallGrade}</span>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-inherit">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className={isDark ? "bg-slate-900" : "bg-slate-50"}>
                <tr>
                  <th className="p-3">{lang.subject}</th>
                  {components.map((comp) => (
                    <th key={comp.id} className="p-3 text-center">
                      {comp.component_name} ({comp.max_marks})
                    </th>
                  ))}
                  <th className="p-3 text-center">{lang.enteredLabel}</th>
                  <th className="p-3 text-left">{lang.missing}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {matrixItem.subjectBreakdowns.map((sb) => (
                  <tr key={sb.subject.id}>
                    <td className="p-3 font-semibold">{sb.subject.subject_name}</td>
                    {sb.compDetails.map((cd) => (
                      <td
                        key={cd.component.id}
                        className="p-3 text-center tabular-nums"
                      >
                        {cd.isAbsent ? (
                          <span className="font-semibold text-rose-500">
                            {lang.absent}
                          </span>
                        ) : cd.isExcused ? (
                          <span className="font-semibold text-amber-500">
                            {lang.excused}
                          </span>
                        ) : cd.marks !== null && cd.marks !== undefined ? (
                          <span className="font-bold text-emerald-500">
                            {cd.marks}
                          </span>
                        ) : (
                          <span className="text-rose-500">—</span>
                        )}
                      </td>
                    ))}
                    <td className="p-3 text-center font-bold tabular-nums">
                      {sb.enteredMarksSum}/{totalAssessmentMax}
                    </td>
                    <td className="p-3 text-xs">
                      {sb.missingComponents.length === 0 ? (
                        <span className="font-semibold text-emerald-500">
                          {lang.complete}
                        </span>
                      ) : (
                        <span className="font-semibold text-amber-500">
                          {sb.missingComponents
                            .map((m) => m.component.component_name)
                            .join(", ")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end border-t border-inherit p-3 sm:p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {lang.close}
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   STUDENT SEMESTER REPORT MODAL ("VIEW REPORT")
========================================================= */

function StudentSemesterReportModal({
  schoolId,
  schoolInfo,
  calendarSystem,
  gradeReportSettings,
  classInfo,
  student,
  semester,
  gradeSubjects,
  components,
  scores,
  gradeScale,
  academicYear,
  darkMode,
  lang,
  onClose,
}: {
  schoolId: string;
  schoolInfo: any;
  calendarSystem: "ethiopian" | "gregorian";
  gradeReportSettings: Record<string, any>;
  classInfo: ClassInfo;
  student: Student;
  semester: number;
  gradeSubjects: SubjectInfo[];
  components: AssessmentComponentRow[];
  scores: StudentAssessmentScoreRow[];
  gradeScale: GradeScaleRow[];
  academicYear: string;
  darkMode: boolean;
  lang: Record<string, string>;
  onClose: () => void;
}) {
  const isDark = darkMode;
  const [printPreviewHtml, setPrintPreviewHtml] = useState<string | null>(null);
  const shell = isDark
    ? "bg-[#111827] text-slate-100 border-slate-700"
    : "bg-white text-slate-800 border-slate-200";
  const muted = isDark ? "text-slate-400" : "text-slate-500";

  // Approved, published, and locked assessment results are available to staff
  // in the Grade Report. Draft and submitted marks remain hidden.
  const publishedComponents = useMemo(
    () =>
      components.filter((component) =>
        scores.some(
          (score) =>
            score.component_id === component.id &&
            Number(score.semester) === Number(semester) &&
            (["approved", "published", "locked"].includes(score.result_status))
        )
      ),
    [components, scores, semester]
  );

  const rows = useMemo(() => {
    return gradeSubjects.map((subj) => {
      const compMarks = publishedComponents.map((comp) => {
        const sc = scores.find(
          (s) =>
            s.student_id === student.id &&
            s.subject_id === subj.id &&
            s.component_id === comp.id &&
            Number(s.semester) === Number(semester) &&
            (["approved", "published", "locked"].includes(s.result_status))
        );
        if (!sc) return null;
        if (sc.is_absent || sc.is_excused) return sc.is_absent ? "ABS" : "EXC";
        return sc.marks !== null && sc.marks !== undefined ? Number(sc.marks) : null;
      });

      // ABS and EXC count as zero. Missing/unpublished marks are not treated as zero.
      const calculationMarks = compMarks.map((mark) =>
        mark === "ABS" || mark === "EXC" ? 0 : mark
      );
      const availableIndexes = calculationMarks
        .map((mark, index) =>
          typeof mark === "number" && !Number.isNaN(mark) ? index : -1
        )
        .filter((index) => index >= 0);
      const availableMax = availableIndexes.reduce(
        (sum, index) => sum + Number(publishedComponents[index]?.max_marks || 0),
        0
      );
      const total = availableIndexes.reduce(
        (sum, index) => sum + Number(calculationMarks[index] || 0),
        0
      );
      const pct =
        availableMax > 0 ? Number(((total / availableMax) * 100).toFixed(2)) : null;

      const matchedGrade =
        pct !== null
          ? gradeScale.find(
              (g) => pct >= Number(g.min_percentage) && pct <= Number(g.max_percentage)
            )?.grade_label ||
            (pct >= 90
              ? "A+"
              : pct >= 80
              ? "A"
              : pct >= 70
              ? "B"
              : pct >= 60
              ? "C"
              : pct >= 50
              ? "D"
              : "F")
          : "—";

      const subjectScores = scores.filter(
        (s) =>
          s.student_id === student.id &&
          s.subject_id === subj.id &&
          Number(s.semester) === Number(semester)
      );
      const publishedSubjectScores = subjectScores.filter(
        (s) => ["approved", "published", "locked"].includes(s.result_status)
      );
      const statusText = !publishedSubjectScores.length
        ? "No approved / published results"
        : publishedSubjectScores.some((score) => score.result_status === "approved")
        ? "Approved"
        : "Published";

      return {
        subjectId: subj.id,
        subjectName: subj.subject_name,
        compMarks,
        total,
        availableMax,
        pct,
        grade: matchedGrade,
        statusText,
      };
    });
  }, [gradeSubjects, publishedComponents, scores, student.id, semester, gradeScale]);

  const reportReady = rows.some((row) => row.availableMax > 0 && row.pct !== null);
  const totalAverage = reportReady
    ? Number(
        (
          rows.filter((row) => row.pct !== null).reduce((sum, row) => sum + Number(row.pct || 0), 0) /
          rows.filter((row) => row.pct !== null).length
        ).toFixed(2)
      )
    : null;

  const overallGrade =
    totalAverage !== null
      ? gradeScale.find(
          (g) =>
            totalAverage >= Number(g.min_percentage) &&
            totalAverage <= Number(g.max_percentage)
        )?.grade_label ||
        (totalAverage >= 90
          ? "A+"
          : totalAverage >= 80
          ? "A"
          : totalAverage >= 70
          ? "B"
          : totalAverage >= 60
          ? "C"
          : totalAverage >= 50
          ? "D"
          : "F")
      : "—";

  const studentName = [student.first_name, student.second_name, student.last_name]
    .filter(Boolean)
    .join(" ");

  const printReport = () => {
    if (!reportReady) return;
    const showLogo = gradeReportSettings?.showLogo !== false && gradeReportSettings?.showSchoolLogo !== false;
    const logo = showLogo ? (gradeReportSettings?.logo_url || schoolInfo?.logo_url || "") : "";
    const schoolName = schoolInfo?.school_name || "SCHOOL NAME";
    const schoolAddress = [schoolInfo?.city, schoolInfo?.country || "Ethiopia"].filter(Boolean).join(", ");
    const headHtml = ["SUBJECT", ...publishedComponents.map((c) => `${c.component_name} (${c.max_marks})`), "APPROVED / PUBLISHED TOTAL", "GRADE", "STATUS"].map((h) => `<th>${esc(h)}</th>`).join("");
    const bodyHtml = rows.map((r) => `<tr><td>${esc(r.subjectName)}</td>${r.compMarks.map((m) => `<td>${esc(m ?? "—")}</td>`).join("")}<td><b>${r.availableMax > 0 ? `${esc(r.total)} / ${esc(r.availableMax)}` : "—"}</b></td><td><b>${esc(r.grade)}</b></td><td>${esc(r.statusText)}</td></tr>`).join("");
    const dateText = new Intl.DateTimeFormat("en-GB", {day:"2-digit",month:"short",year:"numeric",calendar:calendarSystem === "ethiopian" ? "ethiopic" : "gregory"}).format(new Date());
    const html = `<!doctype html><html><head><title>Academic Grade Report</title><style>
      @page{size:A4 portrait;margin:8mm}*{box-sizing:border-box}html,body{font-family:Arial,sans-serif;color:#111827;margin:0}.sheet{min-height:277mm;position:relative;padding:7mm 6mm 17mm}.school-head{display:flex;align-items:center;gap:14px;border-bottom:3px solid #1d4f91;padding-bottom:9px}.logo,.logo-fallback{width:76px;height:76px;object-fit:contain;border:3px solid #2563eb;border-radius:16px;padding:4px}.logo-fallback{display:grid;place-items:center;font-size:40px;font-weight:900;color:#1d4f91}.school-title{flex:1}.school-title h1{font-size:26px;margin:0;color:#10244b}.school-title strong{display:block;color:#1d4f91;font-size:14px;margin:2px 0 5px}.school-title div{font-size:12px}.erp-mark{writing-mode:vertical-rl;transform:rotate(180deg);font-size:20px;font-weight:900;letter-spacing:4px;color:#cbd5e1}.erp-mark small{font-size:10px}.sheet h2{text-align:center;font-size:21px;margin:15px 0 4px;color:#10244b}.year-line{text-align:center;font-size:12px;font-weight:800;margin-bottom:16px}.student-info{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin-bottom:16px;font-size:13px}.student-info div{border-bottom:1px solid #94a3b8;padding:5px 0}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #24466f;padding:8px 6px;text-align:center}th{background:#10244b;color:white;font-size:10px}td:first-child,th:first-child{text-align:left}.summary{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:18px;font-size:12px;font-weight:700}.signature{display:flex;justify-content:space-between;margin-top:38px;font-size:12px}footer{position:absolute;bottom:0;left:6mm;right:6mm;background:#0d1c3c;color:white;padding:10px 14px;display:flex;justify-content:space-between;font-size:10px}@media screen{body{background:#e5e7eb}.sheet{background:white;max-width:210mm;margin:10px auto;box-shadow:0 2px 12px #0002}}@media print{body{background:#fff}.sheet{margin:0;box-shadow:none;break-after:avoid}}
    </style></head><body><section class="sheet"><header class="school-head">${logo ? `<img class="logo" src="${esc(logo)}"/>` : `<div class="logo-fallback">M</div>`}<div class="school-title"><h1>${esc(schoolName)}</h1><strong>Excellence in Education</strong><div>${esc(schoolAddress)}</div></div><div class="erp-mark">MAAMULX<br/><small>SCHOOL ERP</small></div></header><h2>ACADEMIC GRADE REPORT — SEMESTER ${semester}</h2><div class="year-line">ACADEMIC YEAR: ${esc(academicYear || "—")} · ${calendarSystem === "ethiopian" ? "ETHIOPIAN CALENDAR" : "GREGORIAN CALENDAR"} · CLASS: ${esc(classInfo.class_name)}</div><div class="student-info"><div><b>Student Name:</b> ${esc(studentName)}</div><div><b>Student ID:</b> ${esc(student.admission_number || "—")}</div><div><b>Grade:</b> ${esc(classInfo.grade || "—")}</div><div><b>Semester:</b> ${semester}</div></div><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table><div class="summary"><div><b>Current Average (Approved / Published Assessments):</b> ${totalAverage?.toFixed(1) ?? "—"}%</div><div><b>Overall Grade:</b> ${esc(overallGrade)}</div><div><b>Approved / Published Assessment Components:</b> ${publishedComponents.length}</div><div><b>Attendance:</b> —</div></div><div class="signature"><span>Principal Signature: __________________________</span><span>Date: ${esc(dateText)}</span></div><footer><b>Powered by MaamulX School ERP</b><span>${esc(schoolName)} · ${esc(schoolInfo?.website || "")}</span></footer></section></body></html>`;
    setPrintPreviewHtml(html);
  };

  return (
    <div className="fixed top-0 right-0 bottom-0 left-0 md:left-64 z-[70] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5">
      <div
        className={`${shell} flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-inherit p-4 sm:p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <FileText size={20} className="text-blue-500" />
              {lang.studentGradeReport}
            </h2>
            <p className={`mt-1 text-xs ${muted}`}>
              {studentName} · {classInfo.class_name} · Semester {semester}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`rounded-lg p-2 ${muted}`}
            aria-label={lang.close}
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.studentLabel}</p>
              <p className="mt-1 font-bold">{studentName}</p>
              <p className={`text-xs ${muted}`}>
                {student.admission_number || lang.noAdmissionNumber}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.academicYearSemester}</p>
              <p className="mt-1 font-bold">
                {academicYear || "—"} · Semester {semester}
              </p>
              <p className={`text-xs ${muted}`}>
                {classInfo.class_name} (Grade {classInfo.grade || "—"})
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.overallAverageGrade}</p>
              <p className="mt-1 text-xl font-extrabold">
                {totalAverage !== null ? `${totalAverage.toFixed(2)}%` : "—"}{" "}
                <span className="text-blue-500">{overallGrade}</span>
              </p>
              <p className={`text-xs ${muted}`}>
                {reportReady ? "Based on published assessments only" : "No published assessment results yet"}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-inherit">
            <table className="w-full min-w-[760px] text-sm">
              <thead className={isDark ? "bg-slate-900" : "bg-slate-50"}>
                <tr>
                  <th className="p-3 text-left">{lang.subjectLabel}</th>
                  {publishedComponents.map((c) => (
                    <th key={c.id} className="p-3 text-center">
                      {c.component_name}
                      <span className={`block text-[10px] font-normal ${muted}`}>
                        Max {c.max_marks}
                      </span>
                    </th>
                  ))}
                  <th className="p-3 text-center">Published Total</th>
                  <th className="p-3 text-center">{lang.gradeLabel}</th>
                  <th className="p-3 text-center">{lang.statusLabel}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.subjectId} className="border-t border-inherit">
                    <td className="p-3 font-semibold">{r.subjectName}</td>
                    {r.compMarks.map((m, i) => (
                      <td
                        key={`${r.subjectId}-${i}`}
                        className="p-3 text-center tabular-nums"
                      >
                        {m === null ? (
                          <span className="text-rose-500">—</span>
                        ) : (
                          m
                        )}
                      </td>
                    ))}
                    <td className="p-3 text-center font-bold">{r.availableMax > 0 ? `${r.total} / ${r.availableMax}` : "—"}</td>
                    <td className="p-3 text-center font-bold">{r.grade}</td>
                    <td className="p-3 text-center text-xs">{r.statusText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!reportReady && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-600">
              No published assessment results are available for this student in Semester {semester}.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-inherit p-3 sm:p-4">
          <span className={`text-xs ${muted}`}>
            {rows.length} {lang.subjectsLabel} · {publishedComponents.length} approved / published assessment components
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
                isDark ? "border-slate-600" : "border-slate-300"
              }`}
            >
              {lang.close}
            </button>
            <button
              onClick={printReport}
              disabled={!reportReady}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer size={16} />
              {lang.printSemester} {semester}
            </button>
          </div>
        </div>
      </div>

      {printPreviewHtml && (
        <div className="fixed top-0 right-0 bottom-0 left-0 md:left-64 z-[90] flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm sm:p-5">
          <div className="flex h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 text-slate-800">
              <div className="min-w-0">
                <h3 className="font-bold">Grade Report Preview</h3>
                <p className="text-xs text-slate-500">{studentName} · Semester {semester}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const frame = document.getElementById("grade-report-print-frame") as HTMLIFrameElement | null;
                    frame?.contentWindow?.focus();
                    frame?.contentWindow?.print();
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700"
                >
                  <Printer size={16} /> Print
                </button>
                <button
                  type="button"
                  onClick={() => setPrintPreviewHtml(null)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {lang.close}
                </button>
              </div>
            </div>
            <iframe
              id="grade-report-print-frame"
              title="Grade Report Print Preview"
              srcDoc={printPreviewHtml}
              className="min-h-0 flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT: EXAM RESULTS
========================================================= */

export function FormalExamEntry({ mode = "entry" }: { mode?: "entry" | "view" }) {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();

  const langCode = language === "am" ? "am" : language === "en" ? "en" : "so";
  const lang = useMemo(
    () => ({ ...translations.en, ...translations[langCode] }),
    [langCode]
  );

  const isDark = Boolean(darkMode);

  const [userId, setUserId] = useState("");
  const [schoolId, setSchoolId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [role, setRole] = useState("");
  const [schoolAcademicYear, setSchoolAcademicYear] = useState("");
  const [calendarSystem, setCalendarSystem] = useState<"ethiopian" | "gregorian">("ethiopian");
  const [schoolInfo, setSchoolInfo] = useState<any>(null);
  const [gradeReportSettings, setGradeReportSettings] = useState<Record<string, any>>({});

  const [online, setOnline] = useState(navigator.onLine);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [exams, setExams] = useState<Exam[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [schoolBranches, setSchoolBranches] = useState<SchoolBranch[]>([]);
  const [subjects, setSubjects] = useState<SubjectInfo[]>([]);
  const [gradeSubjectLinks, setGradeSubjectLinks] = useState<GradeSubjectLink[]>([]);

  const [assessmentComponents, setAssessmentComponents] = useState<
    AssessmentComponentRow[]
  >([]);
  const [assessmentScores, setAssessmentScores] = useState<
    StudentAssessmentScoreRow[]
  >([]);
  const [gradeScaleRows, setGradeScaleRows] = useState<GradeScaleRow[]>([]);

  const [selectedExamId, setSelectedExamId] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [examSemesterFilter, setExamSemesterFilter] = useState("all");
  const [examSubjectFilter, setExamSubjectFilter] = useState("all");
  const [classSearch, setClassSearch] = useState("");
  const [search, setSearch] = useState("");
  const [formalSortOrder, setFormalSortOrder] = useState("name-asc");
  const [formalAssessmentFilter, setFormalAssessmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formalFiltersApplied, setFormalFiltersApplied] = useState(false);

  const [activeReportTab, setActiveReportTab] = useState<
    "results" | "grade" | "reports"
  >("results");
  const [gradeReportSemester, setGradeReportSemester] = useState<number>(1);
  const [previewModalStudentId, setPreviewModalStudentId] = useState<string | null>(
    null
  );
  const [reportScope, setReportScope] = useState<ReportScope>("section");
  const [branchFilter, setBranchFilter] = useState("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [selectedReportStudentIds, setSelectedReportStudentIds] = useState<string[]>([]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [reportStudent, setReportStudent] = useState<Student | null>(null);

  const isOwner = role === "owner";
  const isManager = role === "manager";
  const isTeacher = role === "teacher";
  const isAdmin = isOwner || isManager;
  const allowed = isOwner || isManager || isTeacher;
  // Keep offline data isolated between schools and user accounts on shared devices.
  const scopeRef = useRef({ schoolId: "", userId: "" });
  scopeRef.current = { schoolId: schoolId || scopeRef.current.schoolId, userId: userId || scopeRef.current.userId };
  const getScopedCacheKey = () => `${CACHE_KEY}:${scopeRef.current.schoolId || "pending"}:${scopeRef.current.userId || "pending"}`;
  const getScopedQueueKey = () => `${QUEUE_KEY}:${scopeRef.current.schoolId || "pending"}:${scopeRef.current.userId || "pending"}`;
  const scopedProfileKey = (uid: string) => `${PROFILE_CACHE_KEY}:${uid}`;
  const readQueue = () => getStored<PendingResult[]>(getScopedQueueKey(), []);
  const queueResults = (payload: ExamResult) => {
    const key = `${payload.exam_id}:${payload.student_id}`;
    const next = readQueue().filter((item) => `${item.payload.exam_id}:${item.payload.student_id}` !== key);
    next.push({ type: "save-result", payload });
    saveStored(getScopedQueueKey(), next);
  };
  const clearQueuedResults = (keys: string[]) => {
    const keySet = new Set(keys);
    saveStored(getScopedQueueKey(), readQueue().filter((item) => !keySet.has(`${item.payload.exam_id}:${item.payload.student_id}`)));
  };
  const formatSchoolDate = (value?: string | null) => {
    if (!value) return "—";
    const date = new Date(`${value.slice(0, 10)}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit", month: "short", year: "numeric",
      calendar: calendarSystem === "ethiopian" ? "ethiopic" : "gregory",
    }).format(date);
  };

  /* =======================================================
     SECTION VISIBILITY
  ======================================================= */

  const allSectionsOf = useCallback(
    (exam: Exam): ClassInfo[] => {
      if (exam.grade) {
        return classes.filter(
          (c) =>
            !!c.grade &&
            c.grade.trim().toLowerCase() === exam.grade?.trim().toLowerCase() &&
            (!exam.school_branch_id ||
              !c.school_branch_id ||
              c.school_branch_id === exam.school_branch_id)
        );
      }

      if (exam.class_id) {
        return classes.filter((c) => c.id === exam.class_id);
      }

      return [];
    },
    [classes]
  );

  const visibleSectionsOf = useCallback(
    (exam: Exam): ClassInfo[] => {
      const base = allSectionsOf(exam);
      if (role === "teacher") {
        return base.filter((c) =>
          assignments.some(
            (a) =>
              a.class_id === c.id &&
              a.subject_id === exam.subject_id &&
              (!a.academic_year ||
                !exam.academic_year ||
                a.academic_year === exam.academic_year) &&
              (!a.school_branch_id ||
                !c.school_branch_id ||
                a.school_branch_id === c.school_branch_id)
          )
        );
      }
      if (role === "manager") {
        return branchId
          ? base.filter((c) => c.school_branch_id === branchId)
          : [];
      }
      return base;
    },
    [allSectionsOf, assignments, role, branchId]
  );

  const semesterOptions = useMemo(
    () => Array.from(new Set(exams.map((exam) => String(exam.assessment_semester || exam.term || "").trim()).filter(Boolean))).sort(),
    [exams]
  );
  const subjectOptions = useMemo(
    () => subjects.filter((subject) => exams.some((exam) => exam.subject_id === subject.id)),
    [subjects, exams]
  );
  const visibleExams = useMemo(
    () => exams.filter((exam) =>
      visibleSectionsOf(exam).length > 0 &&
      (examSemesterFilter === "all" || String(exam.assessment_semester || exam.term || "") === examSemesterFilter) &&
      true
    ),
    [exams, visibleSectionsOf, examSemesterFilter, examSubjectFilter]
  );

  const selectedExam = useMemo(
    () => visibleExams.find((exam) => exam.id === selectedExamId) || null,
    [visibleExams, selectedExamId]
  );

  const sections = useMemo(
    () => (selectedExam ? visibleSectionsOf(selectedExam) : []),
    [selectedExam, visibleSectionsOf]
  );
  const sectionsKey = sections.map((s) => s.id).join(",");

  const branchFilterOptions = useMemo(() => {
    const sectionBranchIds = new Set(
      sections.map((item) => item.school_branch_id).filter(Boolean) as string[]
    );
    return schoolBranches
      .filter((branch) => sectionBranchIds.has(branch.id))
      .sort((a, b) => a.branch_name.localeCompare(b.branch_name));
  }, [sections, schoolBranches]);
  const gradeFilterOptions = useMemo(
    () => Array.from(new Set(sections.map((c) => String(c.grade || "").trim()).filter(Boolean))).sort(),
    [sections]
  );
  const filteredSections = useMemo(
    () => sections.filter((c) =>
      (branchFilter === "all" || c.school_branch_id === branchFilter) &&
      (gradeFilter === "all" || String(c.grade || "").trim() === gradeFilter)
    ),
    [sections, branchFilter, gradeFilter]
  );
  const selectedClass = useMemo(
    () => filteredSections.find((c) => c.id === selectedClassId) || null,
    [filteredSections, selectedClassId]
  );

  const selectedSubject = useMemo(
    () => subjects.find((item) => item.id === selectedExam?.subject_id),
    [subjects, selectedExam]
  );

  useEffect(() => {
    if (selectedExamId && !visibleExams.some((exam) => exam.id === selectedExamId)) {
      setSelectedExamId("");
      setSelectedClassId("");
      setFormalFiltersApplied(false);
    }
  }, [visibleExams, selectedExamId]);

  useEffect(() => {
    if (!filteredSections.length) {
      setSelectedClassId("");
      return;
    }
    if (!filteredSections.some((c) => c.id === selectedClassId)) {
      setSelectedClassId(filteredSections[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExamId, sectionsKey, branchFilter, gradeFilter]);

  /* =======================================================
     CACHE
  ======================================================= */

  const savePageCache = useCallback((data: Record<string, unknown>) => {
    const previous = getStored<Record<string, unknown>>(getScopedCacheKey(), {});
    saveStored(getScopedCacheKey(), {
      ...previous,
      ...data,
      saved_at: new Date().toISOString(),
    });
  }, []);

  const loadPageCache = useCallback(() => {
    const cached = getStored<Record<string, any>>(getScopedCacheKey(), {});
    if (!cached) return;
    if (cached.exams) setExams(cached.exams);
    if (cached.students) setStudents(cached.students);
    if (cached.memberships) setMemberships(cached.memberships);
    if (cached.results) setResults(cached.results);
    if (cached.assignments) setAssignments(cached.assignments);
    if (cached.classes) setClasses(cached.classes);
    if (cached.schoolBranches) setSchoolBranches(cached.schoolBranches);
    if (cached.subjects) setSubjects(cached.subjects);
    if (cached.gradeSubjectLinks) setGradeSubjectLinks(cached.gradeSubjectLinks);
    if (cached.reviews) setReviews(cached.reviews);
    if (cached.schoolAcademicYear) setSchoolAcademicYear(cached.schoolAcademicYear);
  }, []);

  /* =======================================================
     AUTH / PROFILE
  ======================================================= */

  const resolveProfile = useCallback(async () => {
    let authUser: any = null;
    try {
      const { data } = await supabase.auth.getUser();
      authUser = data?.user || null;
    } catch {
      authUser = null;
    }

    if (!authUser) {
      try {
        const { data } = await supabase.auth.getSession();
        authUser = data?.session?.user || null;
      } catch {
        authUser = null;
      }
    }

    const knownUserId = authUser?.id || profile?.authUserId || profile?.user_id || profile?.id;
    let currentProfile: any = profile || (knownUserId ? getStored(scopedProfileKey(knownUserId), null) : null);

    const resolvedUserId =
      knownUserId ||
      currentProfile?.authUserId ||
      currentProfile?.user_id ||
      currentProfile?.id;

    if (!resolvedUserId) {
      throw new Error("Authenticated user profile not found.");
    }

    let userData: any = null;
    if (navigator.onLine) {
      const { data, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("id", resolvedUserId)
        .maybeSingle();

      if (!userError) {
        userData = data;
      }
    }

    currentProfile = {
      ...(currentProfile || {}),
      ...(userData || {}),
    };

    let roleName =
      currentProfile?.role_name ||
      currentProfile?.roles?.name ||
      currentProfile?.role?.name ||
      (typeof currentProfile?.role === "string" ? currentProfile.role : "") ||
      currentProfile?.user_role ||
      "";

    if (!roleName && currentProfile?.role_id && navigator.onLine) {
      const { data: roleData } = await supabase
        .from("roles")
        .select("id, name, role, title")
        .eq("id", currentProfile.role_id)
        .maybeSingle();

      roleName = roleData?.name || roleData?.role || roleData?.title || "";
    }

    const normalizedRole = String(roleName)
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, "_");

    const roleAliases: Record<string, string> = {
      school_owner: "owner",
      schoolowner: "owner",
      school_manager: "manager",
      schoolmanager: "manager",
      class_teacher: "teacher",
      subject_teacher: "teacher",
    };

    const finalRole = roleAliases[normalizedRole] || normalizedRole;
    const resolvedSchoolId = currentProfile?.school_id || "";
    scopeRef.current = { schoolId: resolvedSchoolId, userId: resolvedUserId };
    const resolvedBranchId =
      currentProfile?.school_branch_id || currentProfile?.branch_id || "";

    if (!resolvedSchoolId) {
      throw new Error("School ID is missing from the user profile.");
    }

    const finalProfile = {
      ...currentProfile,
      id: resolvedUserId,
      authUserId: resolvedUserId,
      school_id: resolvedSchoolId,
      school_branch_id: resolvedBranchId,
      role_name: finalRole,
    };

    saveStored(scopedProfileKey(resolvedUserId), finalProfile);

    setUserId(resolvedUserId);
    setSchoolId(resolvedSchoolId);
    setBranchId(resolvedBranchId);
    setRole(finalRole);

    return {
      userId: resolvedUserId,
      schoolId: resolvedSchoolId,
      branchId: resolvedBranchId,
      role: finalRole,
    };
  }, [profile]);

  /* =======================================================
     FETCH DATA
  ======================================================= */

  const fetchSchoolSettings = useCallback(
    async (currentSchoolId: string) => {
      const [{ data }, { data: schoolRow }] = await Promise.all([
        supabase.from("school_settings")
          .select("academic_year, calendar_system, calendar_type, grade_report_settings, logo_url")
          .eq("school_id", currentSchoolId).maybeSingle(),
        supabase.from("schools")
          .select("school_name, logo_url, phone, email, website, address, city, country, principal_name, academic_year")
          .eq("id", currentSchoolId).maybeSingle(),
      ]);
      setSchoolInfo(schoolRow || null);
      setGradeReportSettings((data?.grade_report_settings || {}) as Record<string, any>);
      const cal = String(data?.calendar_system || (data?.calendar_type === "GRE" ? "gregorian" : data?.calendar_type === "ETH" ? "ethiopian" : "ethiopian")).toLowerCase();
      setCalendarSystem(cal === "gregorian" ? "gregorian" : "ethiopian");

      let yr = String(data?.academic_year || schoolRow?.academic_year || "").trim();
      if (!yr) {
        const { data: schoolRow } = await supabase
          .from("schools")
          .select("academic_year")
          .eq("id", currentSchoolId)
          .maybeSingle();
        yr = String(schoolRow?.academic_year || "").trim();
      }

      setSchoolAcademicYear(yr);
      savePageCache({ schoolAcademicYear: yr });
      return yr;
    },
    [savePageCache]
  );

  const fetchTeacherAssignments = useCallback(
    async (teacherUserId: string, currentSchoolId: string) => {
      const { data: teacher, error: teacherError } = await supabase
        .from("teachers")
        .select("id")
        .eq("user_id", teacherUserId)
        .eq("school_id", currentSchoolId)
        .maybeSingle();

      if (teacherError) throw teacherError;
      if (!teacher) {
        setAssignments([]);
        return;
      }

      const { data, error: assignmentError } = await supabase
        .from("teacher_assignments")
        .select("id, class_id, subject_id, academic_year, school_branch_id")
        .eq("school_id", currentSchoolId)
        .eq("teacher_id", teacher.id);

      if (assignmentError) throw assignmentError;

      const rows = (data || []) as Assignment[];
      setAssignments(rows);
      savePageCache({ assignments: rows });
    },
    [savePageCache]
  );

  const fetchSchoolBranches = useCallback(async (currentSchoolId: string) => {
    const { data, error: branchError } = await supabase
      .from("school_branches")
      .select("id, branch_name")
      .eq("school_id", currentSchoolId)
      .order("branch_name", { ascending: true });

    if (branchError) throw branchError;

    const rows = (data || []) as SchoolBranch[];
    setSchoolBranches(rows);
    savePageCache({ schoolBranches: rows });
  }, [savePageCache]);

  const fetchClassesSubjectsAndGradeSubjects = useCallback(
    async (currentSchoolId: string) => {
      const [
        { data: classData, error: classError },
        { data: subjectData, error: subjectError },
        { data: gsData, error: gsError },
      ] = await Promise.all([
        supabase
          .from("classes")
          .select("id, class_name, grade, section, school_branch_id")
          .eq("school_id", currentSchoolId),
        supabase
          .from("subjects")
          .select("id, subject_name, subject_code")
          .eq("school_id", currentSchoolId),
        supabase
          .from("grade_subjects")
          .select("id, school_id, grade, subject_id")
          .eq("school_id", currentSchoolId),
      ]);

      if (classError) throw classError;
      if (subjectError) throw subjectError;
      if (gsError && gsError.code !== "42P01") throw gsError;

      const classRows = (classData || []) as ClassInfo[];
      const subjectRows = (subjectData || []) as SubjectInfo[];
      const gsRows = (gsData || []) as GradeSubjectLink[];

      setClasses(classRows);
      setSubjects(subjectRows);
      setGradeSubjectLinks(gsRows);
      savePageCache({
        classes: classRows,
        subjects: subjectRows,
        gradeSubjectLinks: gsRows,
      });
    },
    [savePageCache]
  );

  const fetchExams = useCallback(
    async (currentSchoolId: string) => {
      const { data, error: examError } = await supabase
        .from("exams")
        .select("*")
        .eq("school_id", currentSchoolId)
        .order("exam_date", { ascending: false });

      if (examError) throw examError;

      const rows = (data || []) as Exam[];
      setExams(rows);
      savePageCache({ exams: rows });
    },
    [savePageCache]
  );

  const fetchResults = useCallback(async (examId: string) => {
    const { data, error: resultError } = await supabase
      .from("exam_results")
      .select("*")
      .eq("exam_id", examId);

    if (resultError) throw resultError;

    const serverRows = (data || []) as ExamResult[];

    const queued = readQueue()
      .map((item) => item.payload)
      .filter((payload) => payload.exam_id === examId);

    const rows = [
      ...serverRows.filter(
        (row) => !queued.some((q) => q.student_id === row.student_id)
      ),
      ...queued,
    ];

    setResults((previous) => {
      const next = [
        ...previous.filter((item) => item.exam_id !== examId),
        ...rows,
      ];
      const cached = getStored<Record<string, any>>(getScopedCacheKey(), {});
      saveStored(getScopedCacheKey(), {
        ...cached,
        results: next,
        saved_at: new Date().toISOString(),
      });
      return next;
    });

    return rows;
  }, []);

  const fetchReviews = useCallback(async (examId: string) => {
    const cached = getStored<Record<string, any>>(getScopedCacheKey(), {});
    const cachedByExam: Record<string, Review[]> = cached.reviewsByExam && !Array.isArray(cached.reviewsByExam)
      ? cached.reviewsByExam as Record<string, Review[]>
      : {};

    if (!navigator.onLine) {
      setReviews(cachedByExam[examId] || []);
      return;
    }

    const { data, error: reviewError } = await supabase
      .from("exam_result_reviews")
      .select("*")
      .eq("exam_id", examId)
      .order("acted_at", { ascending: false });

    if (reviewError) {
      setReviews(cachedByExam[examId] || []);
      return;
    }

    const rows = (data || []) as Review[];
    setReviews(rows);
    saveStored(getScopedCacheKey(), {
      ...cached,
      reviewsByExam: { ...cachedByExam, [examId]: rows },
      saved_at: new Date().toISOString(),
    });
  }, []);

  const fetchAssessmentDetails = useCallback(
    async (currentSchoolId: string, classInfo: ClassInfo | null) => {
      const targetYear = schoolAcademicYear;
      if (!classInfo || !targetYear) return;

      const cache = getStored<Record<string, any>>(getScopedCacheKey(), {});
      const assessmentCacheKey = `grade-report:${targetYear}:${classInfo.id}`;
      const cachedAssessment = cache.assessmentDetails?.[assessmentCacheKey];
      const applyAssessmentCache = (value: any) => {
        setAssessmentComponents(value?.components || []);
        setAssessmentScores(value?.scores || []);
        setGradeScaleRows(value?.gradeScales || []);
      };

      if (!navigator.onLine || !targetYear) {
        if (cachedAssessment) applyAssessmentCache(cachedAssessment);
        else {
          setAssessmentComponents([]);
          setAssessmentScores([]);
          setGradeScaleRows([]);
        }
        return;
      }

      try {
        // Grade Report is class/curriculum based, not tied to the currently
        // selected examination. Load every active assessment structure linked
        // to this class, then collect released results for every subject taught.
        const { data: classStructureLinks, error: linksError } = await supabase
          .from("assessment_structure_classes")
          .select("structure_id")
          .eq("class_id", classInfo.id);
        if (linksError) throw linksError;

        const structureIds = Array.from(
          new Set((classStructureLinks || []).map((row: any) => row.structure_id).filter(Boolean))
        );

        let activeStructureIds: string[] = [];
        if (structureIds.length) {
          const { data: structures, error: structuresError } = await supabase
            .from("assessment_structures")
            .select("id, version, status")
            .eq("school_id", currentSchoolId)
            .eq("academic_year", targetYear)
            .eq("status", "active")
            .in("id", structureIds)
            .order("version", { ascending: false });
          if (structuresError) throw structuresError;
          activeStructureIds = (structures || []).map((row: any) => row.id);
        }

        if (!activeStructureIds.length) {
          const emptyAssessment = { components: [], scores: [], gradeScales: [] };
          applyAssessmentCache(emptyAssessment);
          saveStored(getScopedCacheKey(), {
            ...cache,
            assessmentDetails: {
              ...(cache.assessmentDetails || {}),
              [assessmentCacheKey]: emptyAssessment,
            },
            saved_at: new Date().toISOString(),
          });
          return;
        }

        const [compRes, scoreRes, scaleRes, classExamsRes] = await Promise.all([
          supabase
            .from("assessment_components")
            .select("id, structure_id, component_name, component_code, max_marks, sort_order")
            .in("structure_id", activeStructureIds)
            .order("sort_order", { ascending: true }),
          supabase
            .from("student_assessment_scores")
            .select("id, school_id, structure_id, component_id, student_id, class_id, subject_id, semester, marks, is_absent, is_excused, result_status, remarks")
            .eq("school_id", currentSchoolId)
            .eq("class_id", classInfo.id)
            .in("structure_id", activeStructureIds),
          supabase
            .from("grading_scales")
            .select("id, grade_label, min_percentage, max_percentage, grade_description, sort_order")
            .eq("school_id", currentSchoolId)
            .eq("academic_year", targetYear)
            .order("sort_order", { ascending: true }),
          supabase
            .from("exams")
            .select("id, school_id, exam_name, exam_type, class_id, grade, school_branch_id, subject_id, academic_year, assessment_structure_id, assessment_semester")
            .eq("school_id", currentSchoolId)
            .eq("academic_year", targetYear),
        ]);

        if (compRes.error) throw compRes.error;
        if (scoreRes.error) throw scoreRes.error;
        if (scaleRes.error) throw scaleRes.error;
        if (classExamsRes.error) throw classExamsRes.error;

        const components = (compRes.data || []).map((c: any) => ({
          id: c.id,
          structure_id: c.structure_id,
          component_name: c.component_name,
          component_code: c.component_code,
          max_marks: Number(c.max_marks || 0),
          sort_order: Number(c.sort_order || 0),
        })) as AssessmentComponentRow[];

        const gradeSubjectIds = new Set(
          subjects
            .filter((subject) => {
              const gradeKey = String(classInfo.grade || "").trim().toLowerCase();
              const linked = gradeSubjectLinks.some(
                (link) => String(link.grade || "").trim().toLowerCase() === gradeKey && link.subject_id === subject.id
              );
              const assigned = assignments.some(
                (assignment) => assignment.class_id === classInfo.id && assignment.subject_id === subject.id
              );
              return linked || assigned;
            })
            .map((subject) => subject.id)
        );

        const sameGrade = (value: unknown) =>
          String(value || "").trim().toLowerCase() === String(classInfo.grade || "").trim().toLowerCase();
        const classExams = (classExamsRes.data || []).filter((row: any) => {
          const appliesToClass = row.class_id === classInfo.id || (!row.class_id && sameGrade(row.grade)) || (!!row.grade && sameGrade(row.grade));
          const sameBranch = !row.school_branch_id || !classInfo.school_branch_id || row.school_branch_id === classInfo.school_branch_id;
          const taughtSubject = gradeSubjectIds.size === 0 || gradeSubjectIds.has(row.subject_id);
          return appliesToClass && sameBranch && taughtSubject;
        });

        const classExamIds = classExams.map((row: any) => row.id);
        let releasedExamRows: any[] = [];
        if (classExamIds.length) {
          const { data: resultRows, error: resultError } = await supabase
            .from("exam_results")
            .select("id, exam_id, student_id, subject_id, marks, result_status, is_absent, is_excused, remarks")
            .in("exam_id", classExamIds)
            .in("result_status", ["approved", "published", "locked"]);
          if (resultError) throw resultError;
          releasedExamRows = resultRows || [];
        }

        const normalizeAssessmentName = (value: unknown) =>
          String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        const mergedScores = (scoreRes.data || []) as StudentAssessmentScoreRow[];

        // Merge each subject's released exam into its matching component.
        // This is read-only: the canonical exam_results rows are not rewritten.
        for (const examRow of classExams as any[]) {
          const examName = normalizeAssessmentName(`${examRow.exam_type || ""} ${examRow.exam_name || ""}`);
          const structureComponents = examRow.assessment_structure_id
            ? components.filter((component) => component.structure_id === examRow.assessment_structure_id)
            : components;
          const componentMatchesExam = (component: AssessmentComponentRow) => {
            const componentName = normalizeAssessmentName(`${component.component_name} ${component.component_code || ""}`);
            const has = (...terms: string[]) => terms.some((term) => componentName.includes(term));
            if (/(mid|midterm|mid term)/.test(examName)) return has("mid exam", "midterm", "mid term", "mid examination");
            if (/(final|end term|endterm)/.test(examName)) return has("final exam", "final examination", "end term", "endterm");
            if (/(assignment|homework|classwork)/.test(examName)) return has("assignment", "homework", "classwork");
            if (/(book|notebook|exercise)/.test(examName)) return has("book evaluation", "book work", "notebook", "exercise");
            const tokens = examName.split(" ").filter((token) => token.length > 3);
            return tokens.length > 0 && tokens.some((token) => componentName.includes(token));
          };
          const matchedComponent = structureComponents.find(componentMatchesExam)
            || (structureComponents.length === 1 ? structureComponents[0] : null);
          if (!matchedComponent) continue;

          const resultsForExam = releasedExamRows.filter((result) => result.exam_id === examRow.id);
          for (const result of resultsForExam) {
            const semesterNumber = Number(examRow.assessment_semester || 1);
            const existingIndex = mergedScores.findIndex((score) =>
              score.student_id === result.student_id &&
              score.subject_id === (result.subject_id || examRow.subject_id) &&
              score.component_id === matchedComponent.id &&
              Number(score.semester) === semesterNumber
            );
            const linkedScore: StudentAssessmentScoreRow = {
              id: existingIndex >= 0 ? mergedScores[existingIndex].id : `exam-result-${examRow.id}-${result.student_id}`,
              school_id: currentSchoolId,
              structure_id: matchedComponent.structure_id || activeStructureIds[0],
              component_id: matchedComponent.id,
              student_id: result.student_id,
              class_id: classInfo.id,
              subject_id: result.subject_id || examRow.subject_id,
              semester: semesterNumber,
              marks: result.marks === null ? null : Number(result.marks),
              is_absent: !!result.is_absent,
              is_excused: !!result.is_excused,
              result_status: result.result_status,
              remarks: result.remarks || null,
            };
            if (existingIndex >= 0) mergedScores[existingIndex] = linkedScore;
            else mergedScores.push(linkedScore);
          }
        }

        const assessmentDetails = {
          components,
          scores: mergedScores,
          gradeScales: (scaleRes.data || []).map((g: any) => ({
            id: g.id,
            grade_label: g.grade_label,
            min_percentage: Number(g.min_percentage),
            max_percentage: Number(g.max_percentage),
            grade_description: g.grade_description || "",
            sort_order: Number(g.sort_order || 0),
          })) as GradeScaleRow[],
        };
        applyAssessmentCache(assessmentDetails);
        saveStored(getScopedCacheKey(), {
          ...cache,
          assessmentDetails: {
            ...(cache.assessmentDetails || {}),
            [assessmentCacheKey]: assessmentDetails,
          },
          saved_at: new Date().toISOString(),
        });
      } catch (err) {
        console.warn("Assessment details fetch warning:", err);
      }
    },
    [schoolAcademicYear, subjects, gradeSubjectLinks, assignments]
  );

  const loadExamData = useCallback(
    async (exam: Exam, fallbackYear?: string) => {
      const sectionIds = visibleSectionsOf(exam).map((c) => c.id);

      if (!sectionIds.length) {
        setMemberships([]);
        setStudents([]);
      } else {
        const targetAcademicYear =
          exam.academic_year || fallbackYear || schoolAcademicYear;
        if (!targetAcademicYear) {
          throw new Error(
            "Academic year is not set on this exam or in school settings."
          );
        }

        const { data: membershipData, error: membershipError } = await supabase
          .from("student_classes")
          .select("student_id, class_id")
          .in("class_id", sectionIds)
          .eq("academic_year", targetAcademicYear)
          .eq("status", "active");

        if (membershipError) throw membershipError;

        const membershipRows = Array.from(
          new Map(
            ((membershipData || []) as Membership[]).map((m) => [
              `${m.student_id}:${m.class_id}`,
              m,
            ])
          ).values()
        );
        const studentIds = [...new Set(membershipRows.map((m) => m.student_id))];

        let studentRows: Student[] = [];
        if (studentIds.length) {
          const { data, error: studentError } = await supabase
            .from("students")
            .select(
              "id, school_id, admission_number, first_name, last_name, second_name, status"
            )
            .in("id", studentIds)
            .order("first_name", { ascending: true });
          if (studentError) throw studentError;
          studentRows = (data || []) as Student[];
        }

        setMemberships(membershipRows);
        setStudents(studentRows);
        savePageCache({ memberships: membershipRows, students: studentRows });
      }

      await fetchResults(exam.id);
      await fetchReviews(exam.id);
    },
    [
      visibleSectionsOf,
      schoolAcademicYear,
      fetchResults,
      fetchReviews,
      savePageCache,
    ]
  );

  const loadPage = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const current = await resolveProfile();
      if (!["owner", "manager", "teacher"].includes(current.role)) {
        setRole(current.role);
        setLoading(false);
        return;
      }

      const [, yr] = await Promise.all([
        fetchClassesSubjectsAndGradeSubjects(current.schoolId),
        fetchSchoolSettings(current.schoolId),
        fetchSchoolBranches(current.schoolId),
      ]);

      if (current.role === "teacher") {
        await fetchTeacherAssignments(current.userId, current.schoolId);
      }

      await fetchExams(current.schoolId);
      if (yr) setSchoolAcademicYear(yr);
    } catch (err: any) {
      console.error("Exam Results loading error:", err);
      loadPageCache();
      if (navigator.onLine) {
        setError(err?.message || lang.error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    resolveProfile,
    fetchClassesSubjectsAndGradeSubjects,
    fetchSchoolSettings,
    fetchSchoolBranches,
    fetchTeacherAssignments,
    fetchExams,
    loadPageCache,
    lang.error,
  ]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPage();
  };

  useEffect(() => {
    if (!selectedExam) return;
    let active = true;

    const run = async () => {
      try {
        await loadExamData(selectedExam);
      } catch (err: any) {
        if (active && navigator.onLine) {
          setError(err?.message || lang.error);
        }
      }
    };

    run();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExamId, sectionsKey]);

  useEffect(() => {
    if (!schoolId || !selectedClass || !schoolAcademicYear) return;
    void fetchAssessmentDetails(schoolId, selectedClass);
  }, [schoolId, selectedClass, schoolAcademicYear, fetchAssessmentDetails, online]);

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

  /* =======================================================
     OFFLINE QUEUE SYNC
  ======================================================= */

  const syncQueue = useCallback(async () => {
    if (!navigator.onLine || syncing) return;
    const queue = readQueue();
    if (!queue.length) return;

    setSyncing(true);
    try {
      const payloads = queue.map((item) => item.payload);
  const {
  data: { user },
  error: authError,
} = await supabase.auth.getUser();

console.log("[EXAM QUEUE SYNC DEBUG]", {
  authUserId: user?.id,
  authError,
  payloads: payloads.map((p) => ({
    exam_id: p.exam_id,
    student_id: p.student_id,
    school_id: p.school_id,
    result_status: p.result_status,
  })),
});

const { error: syncError } = await supabase
  .from("exam_results")
  .upsert(payloads, { onConflict: "exam_id,student_id" });

if (syncError) {
  console.error("[EXAM QUEUE SYNC ERROR]", {
    message: syncError.message,
    code: syncError.code,
    details: syncError.details,
    hint: syncError.hint,
  });

  setError(syncError.message || lang.error);
} else {
  clearQueuedResults(payloads.map((p) => `${p.exam_id}:${p.student_id}`));
  if (selectedExam) await fetchResults(selectedExam.id);
}
    } catch (err) {
      console.error("Queue sync error:", err);
    } finally {
      setSyncing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncing, selectedExam, fetchResults, lang.error]);

  useEffect(() => {
    if (online) syncQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  /* =======================================================
     DERIVED DATA (RESULTS, GRADE REPORT, EXAM REPORTS)
  ======================================================= */

  const examResults = useMemo(
    () => results.filter((item) => item.exam_id === selectedExamId),
    [results, selectedExamId]
  );

  // Formal Exam status summary for the embedded Exam Entry workspace.
  const formalStatusCounts = useMemo(() => {
    const draft = examResults.filter((row: any) => row.result_status === "draft").length;
    const submitted = examResults.filter((row: any) => row.result_status === "submitted").length;
    const approved = examResults.filter((row: any) =>
      ["approved", "published", "locked"].includes(String(row.result_status || "").toLowerCase())
    ).length;

    // Rejections are recorded in the review history and returned to Draft for correction.
    const latestReviewByClass = new Map<string, Review>();
    reviews.forEach((review) => {
      if (!latestReviewByClass.has(review.class_id)) latestReviewByClass.set(review.class_id, review);
    });
    const rejectedClassIds = new Set(
      [...latestReviewByClass.values()]
        .filter((review) => review.action === "rejected")
        .map((review) => review.class_id)
    );
    const rejectedStudents = new Set(
      memberships
        .filter((membership) => rejectedClassIds.has(membership.class_id))
        .map((membership) => membership.student_id)
        .filter((studentId) => examResults.some((row: any) => row.student_id === studentId))
    );
    const rejected = examResults.filter((row: any) => row.result_status === "rejected").length
      + [...rejectedStudents].filter((studentId) =>
        !examResults.some((row: any) => row.student_id === studentId && row.result_status === "rejected")
      ).length;

    return { total: examResults.length, draft, submitted, approved, rejected };
  }, [examResults, reviews, memberships]);

  const getResult = (studentId: string) => {
    if (!selectedExam) return undefined;
    return examResults.find(
      (item) => item.exam_id === selectedExam.id && item.student_id === studentId
    );
  };

  const getStudentName = (student: Student) =>
    [student.first_name, student.second_name, student.last_name]
      .filter(Boolean)
      .join(" ");

  const sectionStudents = useMemo(() => {
    const ids = new Set(
      memberships
        .filter((m) => m.class_id === selectedClassId)
        .map((m) => m.student_id)
    );
    return students.filter((s) => ids.has(s.id));
  }, [memberships, students, selectedClassId]);

  const sectionRows = useMemo(
    () =>
      sectionStudents
        .map((s) => examResults.find((r) => r.student_id === s.id))
        .filter(Boolean) as ExamResult[],
    [sectionStudents, examResults]
  );

  const statusForSection = (
    classId: string,
    source: ExamResult[] = examResults
  ): Status => {
    const ids = new Set(
      memberships.filter((m) => m.class_id === classId).map((m) => m.student_id)
    );
    if (ids.size === 0) return "draft";

    const rows = source.filter((r) => ids.has(r.student_id));
    if (rows.length !== ids.size) return "draft";
    const statuses = new Set(rows.map((r) => r.result_status));
    // A section must have one uniform workflow state; mixed rows are not editable.
    if (statuses.size !== 1) return "draft";
    return rows[0]?.result_status || "draft";
  };

  const sectionStatus = selectedClassId
    ? statusForSection(selectedClassId)
    : "draft";
  const sectionResultStatuses = new Set(sectionRows.map((r) => r.result_status));
  const sectionHasMixedStatuses = sectionResultStatuses.size > 1;
  // Mark entry is enabled only when this component is embedded in the Exam Entry tab.
  // The standalone Exam Results page is intentionally read-only for every role.
  const editable = mode === "entry" && isTeacher && sectionStatus === "draft" && !sectionHasMixedStatuses;

  const rankMap = useMemo(() => computeRankMap(sectionRows), [sectionRows]);

  const sectionReviews = useMemo(
    () => reviews.filter((r) => r.class_id === selectedClassId),
    [reviews, selectedClassId]
  );
  const lastReview = sectionReviews[0];

  const gradedRows = sectionRows.filter(
    (r) => r.marks !== null || r.is_absent || r.is_excused
  );
  const passingMarks = Number(selectedExam?.passing_marks || 0);
  const resultMarks = (r: ExamResult) => r.is_absent || r.is_excused ? 0 : Number(r.marks || 0);
  const passedCount = gradedRows.filter(
    (r) => resultMarks(r) >= passingMarks
  ).length;
  const failedCount = gradedRows.filter(
    (r) => resultMarks(r) < passingMarks
  ).length;
  const enteredCount = sectionRows.filter(
    (r) => r.marks !== null || r.is_absent || r.is_excused
  ).length;
  const averagePct = gradedRows.length
    ? gradedRows.reduce((sum, r) => sum + Number(r.percentage || 0), 0) /
      gradedRows.length
    : null;
  const highest = gradedRows.length
    ? Math.max(...gradedRows.map(resultMarks))
    : null;
  const lowest = gradedRows.length
    ? Math.min(...gradedRows.map(resultMarks))
    : null;

  const filteredStudents = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    const rows = sectionStudents.filter((student) => {
      const name = getStudentName(student).toLowerCase();
      const matchesSearch =
        !keyword ||
        name.includes(keyword) ||
        String(student.admission_number || "").toLowerCase().includes(keyword);

      const result = examResults.find((r) => r.student_id === student.id);
      const matchesStatus =
        statusFilter === "all" ||
        (result?.result_status || "draft") === statusFilter;

      return matchesSearch && matchesStatus;
    });
    return rows.sort((a, b) => {
      const byName = getStudentName(a).localeCompare(getStudentName(b), undefined, { numeric: true, sensitivity: "base" });
      if (formalSortOrder === "name-desc") return -byName;
      if (formalSortOrder === "date-desc" || formalSortOrder === "date-asc") {
        const byDate = String((a as any).created_at || (a as any).admission_date || "").localeCompare(String((b as any).created_at || (b as any).admission_date || ""));
        return formalSortOrder === "date-desc" ? -byDate : byDate;
      }
      return byName;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionStudents, search, statusFilter, examResults, formalSortOrder, selectedExam]);

  // Grade Subjects matched to class grade (with teacher_assignments fallback)
  // Grade Report subjects come from the student's class curriculum/teacher
  // assignments, never from the currently selected examination.
  const gradeSubjectsForClass = useMemo(() => {
    const gradeKey = String(selectedClass?.grade || "").trim().toLowerCase();

    const linkedIds = gradeKey
      ? gradeSubjectLinks
          .filter((g) => String(g.grade || "").trim().toLowerCase() === gradeKey)
          .map((g) => g.subject_id)
      : [];

    const assignedIds = selectedClass
      ? assignments
          .filter((a) => a.class_id === selectedClass.id)
          .map((a) => a.subject_id)
      : [];

    const uniqueIds = Array.from(new Set([...linkedIds, ...assignedIds].filter(Boolean)));
    return subjects.filter((subject) => uniqueIds.includes(subject.id));
  }, [selectedClass, gradeSubjectLinks, assignments, subjects]);

  const totalAssessmentMax = useMemo(
    () =>
      assessmentComponents.reduce(
        (sum, c) => sum + Number(c.max_marks || 0),
        0
      ),
    [assessmentComponents]
  );

  const resolveGradeLabel = useCallback(
    (pct: number | null) => {
      if (pct === null || Number.isNaN(pct)) return "—";
      if (gradeScaleRows.length) {
        const matched = gradeScaleRows.find(
          (g) => pct >= Number(g.min_percentage) && pct <= Number(g.max_percentage)
        );
        if (matched) return matched.grade_label;
      }
      if (pct >= 90) return "A+";
      if (pct >= 80) return "A";
      if (pct >= 70) return "B";
      if (pct >= 60) return "C";
      if (pct >= 50) return "D";
      return "F";
    },
    [gradeScaleRows]
  );

  // Per-student & per-subject assessment breakdown for selected semester
  const studentGradeMatrix: StudentGradeMatrixItem[] = useMemo(() => {
    return sectionStudents.map((student) => {
      const subjectBreakdowns: SubjectBreakdownItem[] = gradeSubjectsForClass.map(
        (subj) => {
          const compDetails = assessmentComponents.map((comp) => {
            const entry = assessmentScores.find(
              (sc) =>
                sc.student_id === student.id &&
                sc.subject_id === subj.id &&
                sc.component_id === comp.id &&
                Number(sc.semester) === Number(gradeReportSemester)
            );

            const isExcusedOrAbsent = !!(entry?.is_absent || entry?.is_excused);
            const hasMark =
              entry !== undefined &&
              entry !== null &&
              (isExcusedOrAbsent ||
                (entry.marks !== null && entry.marks !== undefined));

            return {
              component: comp,
              filled: hasMark,
              marks: entry?.marks ?? null,
              isAbsent: !!entry?.is_absent,
              isExcused: !!entry?.is_excused,
            };
          });

          const filledCount = compDetails.filter((d) => d.filled).length;
          const missingComponents = compDetails.filter((d) => !d.filled);
          const enteredMarksSum = compDetails.reduce(
            (sum, d) =>
              !d.isAbsent && !d.isExcused && d.marks !== null
                ? sum + Number(d.marks)
                : sum,
            0
          );

          const pct =
            totalAssessmentMax > 0 && filledCount > 0
              ? Number(((enteredMarksSum / totalAssessmentMax) * 100).toFixed(1))
              : null;

          return {
            subject: subj,
            compDetails,
            filledCount,
            totalComponents: assessmentComponents.length,
            missingComponents,
            enteredMarksSum,
            pct,
            gradeLabel:
              filledCount === assessmentComponents.length &&
              assessmentComponents.length > 0
                ? resolveGradeLabel(pct)
                : "—",
          };
        }
      );

      const totalFilledSlots = subjectBreakdowns.reduce(
        (s, x) => s + x.filledCount,
        0
      );
      const totalPossibleSlots = subjectBreakdowns.reduce(
        (s, x) => s + x.totalComponents,
        0
      );
      const totalMissingSlots = Math.max(0, totalPossibleSlots - totalFilledSlots);

      const overallAvg =
        subjectBreakdowns.length > 0 &&
        subjectBreakdowns.every((x) => x.filledCount > 0 && x.pct !== null)
          ? Number(
              (
                subjectBreakdowns.reduce((s, x) => s + Number(x.pct || 0), 0) /
                subjectBreakdowns.length
              ).toFixed(1)
            )
          : null;

      return {
        student,
        subjectBreakdowns,
        totalFilledSlots,
        totalPossibleSlots,
        totalMissingSlots,
        overallAvg,
        overallGrade:
          overallAvg !== null ? resolveGradeLabel(overallAvg) : "—",
      };
    });
  }, [
    sectionStudents,
    gradeSubjectsForClass,
    assessmentComponents,
    assessmentScores,
    gradeReportSemester,
    totalAssessmentMax,
    resolveGradeLabel,
  ]);

  const activePreviewModalItem = useMemo(() => {
    if (!previewModalStudentId) return null;
    return (
      studentGradeMatrix.find((m) => m.student.id === previewModalStudentId) ||
      null
    );
  }, [studentGradeMatrix, previewModalStudentId]);

  const bulkReportItems = useMemo(() => {
    if (!selectedExam) return [];
    const targetSections =
      reportScope === "grade"
        ? filteredSections
        : selectedClass
        ? [selectedClass]
        : [];

    const items: Array<{
      classInfo: ClassInfo;
      student: Student;
      result?: ExamResult;
      rank: number | string;
    }> = [];

    for (const sec of targetSections) {
      const secStudentIds = new Set(
        memberships.filter((m) => m.class_id === sec.id).map((m) => m.student_id)
      );
      const secStudentsList = students.filter((s) => secStudentIds.has(s.id));
      const secExamRows = secStudentsList
        .map((s) => examResults.find((r) => r.student_id === s.id))
        .filter(Boolean) as ExamResult[];
      const secRanks = computeRankMap(secExamRows);

      for (const st of secStudentsList) {
        items.push({
          classInfo: sec,
          student: st,
          result: examResults.find((r) => r.student_id === st.id),
          rank: secRanks.get(st.id) ?? "—",
        });
      }
    }

    return items;
  }, [
    selectedExam,
    reportScope,
    filteredSections,
    selectedClass,
    memberships,
    students,
    examResults,
  ]);

  const selectedBulkReportItems = useMemo(
    () => bulkReportItems.filter((item) => selectedReportStudentIds.includes(item.student.id)),
    [bulkReportItems, selectedReportStudentIds]
  );

  /* =======================================================
     EDITING / SAVE / SUBMIT / WORKFLOW
  ======================================================= */

  const updateResult = (student: Student, patch: Partial<ExamResult>) => {
    if (!selectedExam || !editable) return;

    const existing = getResult(student.id);
    const base: ExamResult = existing || {
      id: makeId(),
      school_id: selectedExam.school_id || schoolId || null,
      exam_id: selectedExam.id,
      student_id: student.id,
      subject_id: selectedExam.subject_id,
      marks: null,
      percentage: null,
      grade: null,
      remarks: null,
      result_status: "draft",
      is_absent: false,
      is_excused: false,
      rank: null,
      entered_by: userId,
      updated_by: userId,
    };

    const next: ExamResult = {
      ...base,
      ...patch,
      result_status: "draft",
      updated_by: userId,
    };

    if (next.is_absent || next.is_excused) {
      next.marks = null;
      next.percentage = null;
      next.grade = null;
    } else if (next.marks === null) {
      next.percentage = null;
    } else {
      const pct = calculatePercentage(
        Number(next.marks),
        Number(selectedExam.max_marks)
      );
      next.percentage = Number(pct.toFixed(2));
    }

    setResults((previous) => [
      ...previous.filter(
        (item) =>
          !(item.exam_id === next.exam_id && item.student_id === next.student_id)
      ),
      next,
    ]);
  };

  const handleMarksChange = (student: Student, raw: string) => {
    if (!selectedExam) return;
    if (raw === "") {
      updateResult(student, { marks: null });
      return;
    }
    const value = Number(raw);
    if (
      Number.isNaN(value) ||
      value < 0 ||
      value > Number(selectedExam.max_marks)
    ) {
      setError(lang.marksInvalid);
      return;
    }
    setError("");
    updateResult(student, { marks: value, is_absent: false, is_excused: false });
  };

  const persistSection = async (): Promise<boolean> => {
    if (!selectedExam || !selectedClass || sectionStudents.length === 0)
      return false;

    for (const student of sectionStudents) {
      const row = getResult(student.id);
      if (
        row?.marks !== null &&
        row?.marks !== undefined &&
        (Number(row.marks) < 0 || Number(row.marks) > Number(selectedExam.max_marks))
      ) {
        setError(lang.marksInvalid);
        return false;
      }
    }

    const activeRowsForRank = sectionStudents
      .map((s) => getResult(s.id))
      .filter(Boolean) as ExamResult[];
    const ranks = computeRankMap(activeRowsForRank);

    const payloads: ExamResult[] = sectionStudents.map((student) => {
      const existing = getResult(student.id);
      const isAway = !!(existing?.is_absent || existing?.is_excused);
      const marks = isAway ? null : existing?.marks ?? null;
      const pct =
        marks !== null && !isAway
          ? Number(
              calculatePercentage(
                Number(marks),
                Number(selectedExam.max_marks)
              ).toFixed(2)
            )
          : null;

      return {
        id: existing?.id || makeId(),
        school_id:
          existing?.school_id || selectedExam.school_id || schoolId || null,
        exam_id: selectedExam.id,
        student_id: student.id,
        subject_id: selectedExam.subject_id,
        marks,
        percentage: pct,
        grade: isAway ? null : existing?.grade ?? null,
        remarks: existing?.remarks ?? null,
        result_status: existing?.result_status || "draft",
        is_absent: !!existing?.is_absent,
        is_excused: !!existing?.is_excused,
        rank: ranks.get(student.id) ?? null,
        entered_by: existing?.entered_by || userId,
        updated_by: userId,
      };
    });

    setResults((previous) => {
      const sectionStudentIds = new Set(sectionStudents.map((s) => s.id));
      const others = previous.filter(
        (item) =>
          !(
            item.exam_id === selectedExam.id &&
            sectionStudentIds.has(item.student_id)
          )
      );
      return [...others, ...payloads];
    });

    if (!navigator.onLine) {
      payloads.forEach(queueResults);
      setMessage(lang.savedOffline);
      return false;
    }

    const { error: saveError } = await supabase
      .from("exam_results")
      .upsert(payloads, { onConflict: "exam_id,student_id" });

    if (saveError) {
      payloads.forEach(queueResults);
      setError(saveError.message || lang.error);
      return false;
    }

    clearQueuedResults(payloads.map((p) => `${p.exam_id}:${p.student_id}`));
    return true;
  };

  const handleSaveDraft = async () => {
    if (!isTeacher || !editable) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const ok = await persistSection();
      if (ok) setMessage(lang.saved);
    } catch (err: any) {
      setError(err?.message || lang.error);
    } finally {
      setSaving(false);
    }
  };

  const logReview = async (action: string, note: string, strict = false) => {
    if (!selectedExam || !selectedClassId) return;
    const { error: reviewError } = await supabase
      .from("exam_result_reviews")
      .insert([
        {
          exam_id: selectedExam.id,
          class_id: selectedClassId,
          action,
          note: note || null,
          acted_by: userId || null,
        },
      ]);
    if (reviewError) {
      if (strict) throw reviewError;
      console.warn("Could not log review:", reviewError.message);
    }
  };

  const notifyUsers = async (
    userIds: (string | null | undefined)[],
    title: string,
    text: string
  ) => {
    if (!selectedExam) return;
    const targets = [...new Set(userIds.filter(Boolean))] as string[];
    if (!targets.length) return;
    try {
      await supabase.from("notifications").insert(
        targets.map((id) => ({
          user_id: id,
          title,
          message: text,
          category: "result",
          source: "school",
          school_id: schoolId || null,
          entity_type: "exam",
          entity_id: selectedExam.id,
        }))
      );
    } catch (err) {
      console.warn("Notification failed:", err);
    }
  };

  const syncExamAggregate = async (rows: ExamResult[], action: string) => {
    if (!selectedExam) return;
    try {
      const all = allSectionsOf(selectedExam);
      const visible = visibleSectionsOf(selectedExam);
      if (!all.length || visible.length !== all.length) return;

      const aggregate = minStatus(all.map((c) => statusForSection(c.id, rows)));
      const patch: Record<string, unknown> = {
        results_status: aggregate,
        results_published: aggregate === "published" || aggregate === "locked",
        updated_by: userId || null,
      };
      if (action === "published") patch.published_at = new Date().toISOString();
      if (action === "locked") patch.locked_at = new Date().toISOString();

      await supabase
        .from("exams")
        .update(patch)
        .eq("id", selectedExam.id)
        .eq("school_id", schoolId);

      setExams((previous) =>
        previous.map((exam) =>
          exam.id === selectedExam.id
            ? {
                ...exam,
                results_status: aggregate,
                results_published:
                  aggregate === "published" || aggregate === "locked",
              }
            : exam
        )
      );
    } catch (err) {
      console.warn("Could not update exam summary:", err);
    }
  };

  const refreshAfterAction = async (action: string) => {
    if (!selectedExam) return;
    const rows = await fetchResults(selectedExam.id);
    await fetchReviews(selectedExam.id);
    await syncExamAggregate(rows, action);
  };

  const handleSubmit = async () => {
    if (!isTeacher || !selectedExam || !selectedClass || !editable) return;

    if (!online) {
      setError(lang.onlineRequired);
      return;
    }

    const incomplete = sectionStudents.some((s) => {
      const row = getResult(s.id);
      return !row || (row.marks === null && !row.is_absent && !row.is_excused) || row.result_status !== "draft";
    });
    if (incomplete || sectionStudents.length === 0 || sectionHasMixedStatuses) {
      setError(lang.incomplete);
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const saved = await persistSection();
      if (!saved) return;

      const studentIds = sectionStudents.map((s) => s.id);
      const { data: updatedRows, error: updateError } = await supabase
        .from("exam_results")
        .update({ result_status: "submitted", updated_by: userId })
        .eq("exam_id", selectedExam.id)
        .in("student_id", studentIds)
        .eq("result_status", "draft")
        .select("id");

      if (updateError) throw updateError;
      if (!updatedRows || updatedRows.length !== studentIds.length) {
        throw new Error(
          `Submit incomplete: updated ${updatedRows?.length ?? 0} of ${
            studentIds.length
          } students.`
        );
      }
      await logReview("submitted", "", true);
      setMessage(lang.submittedMessage);
      await refreshAfterAction("submitted");
    } catch (err: any) {
      setError(err?.message || lang.error);
    } finally {
      setSaving(false);
    }
  };

  const runTransition = async (kind: keyof typeof TRANSITIONS, note = "") => {
    const canReview =
      (isManager || isOwner) &&
      (kind === "approve" || kind === "reject" || kind === "openApproved" || kind === "openPublished");
    const canFinalize =
      isOwner && (kind === "publish" || kind === "lock" || kind === "unlock");
    if ((!canReview && !canFinalize) || !selectedExam || !selectedClass) return;

    if (!online) {
      setError(lang.onlineRequired);
      return;
    }

    const step = TRANSITIONS[kind];
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const studentIds = sectionStudents.map((s) => s.id);
      const {
  data: { user },
  error: authError,
} = await supabase.auth.getUser();

console.log("[EXAM SUBMIT AUTH]", {
  authUserId: user?.id,
  expectedOwnerId: "79adb15a-fd58-4668-8bee-1a379be5488d",
  isExpectedOwner:
    user?.id === "79adb15a-fd58-4668-8bee-1a379be5488d",
  authError,
});

console.log("[EXAM SUBMIT ROWS]", {
  examId: selectedExam.id,
  classStudents: studentIds,
});
      const { data, error: updateError } = await supabase
        .from("exam_results")
        .update({ result_status: step.to, updated_by: userId })
        .eq("exam_id", selectedExam.id)
        .in("student_id", studentIds)
        .eq("result_status", step.from)
        .select("id, entered_by");

      if (updateError) throw updateError;

      if (!data || data.length !== studentIds.length) {
        setError(lang.nothingToUpdate);
        await fetchResults(selectedExam.id);
        return;
      }

      await logReview(step.log, kind === "reject" ? note : "", true);

      const entrants = data.map((row: any) => row.entered_by);
      const label = `${selectedExam.exam_name} — ${selectedClass.class_name}`;

      if (kind === "approve") {
        setMessage(lang.approvedMessage);
        notifyUsers(entrants, "Results approved", label);
      } else if (kind === "reject") {
        setMessage(lang.rejectedMessage);
        notifyUsers(
          entrants,
          "Results returned for correction",
          `${label}: ${note}`
        );
      } else if (kind === "publish") {
        setMessage(lang.publishedMessage);
        notifyUsers(entrants, "Results published", label);
      } else if (kind === "lock") {
        setMessage(lang.lockedMessage);
      } else if (kind === "unlock") {
        setMessage("Results unlocked: status changed from Locked to Published. Use Open to Update to return them to Draft for teacher corrections.");
        notifyUsers(entrants, "Results unlocked", `${label}: results are now Published. A manager or School Owner must select Open to Update before marks can be edited.`);
      } else {
        setMessage("Results reopened for correction. Their status is now Draft, and the subject teacher can edit the marks and submit them again for approval.");
        notifyUsers(entrants, "Results opened for update", `${label}: results are now Draft. Please correct the marks and submit them again for approval.`);
      }

      await refreshAfterAction(step.log);
    } catch (err: any) {
      setError(err?.message || lang.error);
    } finally {
      setSaving(false);
    }
  };

  const confirmReject = async () => {
    if (!rejectNote.trim()) {
      setError(lang.reasonRequired);
      return;
    }
    const note = rejectNote.trim();
    setRejectOpen(false);
    setRejectNote("");
    await runTransition("reject", note);
  };

  /* =======================================================
     PRINT / ANNUAL & SEMESTER BULK REPORTS / EXPORT
  ======================================================= */

  const statusLabel = (status?: string | null) => {
    switch (status) {
      case "submitted":
        return lang.submittedStatus;
      case "approved":
        return lang.approvedStatus;
      case "published":
        return lang.publishedStatus;
      case "locked":
        return lang.locked;
      default:
        return lang.draft;
    }
  };

  const reportRows = () =>
    sectionStudents.map((student, index) => {
      const row = getResult(student.id);
      return {
        no: index + 1,
        admission: student.admission_number || "",
        name: getStudentName(student),
        marks: row?.is_absent
          ? lang.absent
          : row?.is_excused
          ? lang.excused
          : row?.marks ?? "",
        max: selectedExam?.max_marks ?? "",
        percentage:
          row?.percentage != null ? `${Number(row.percentage).toFixed(1)}%` : "",
        grade: row?.grade || "",
        rank: rankMap.get(student.id) ?? "",
        remarks: row?.remarks || "",
        status: statusLabel(row?.result_status),
      };
    });

  const reportHeaders = [
    "#",
    lang.admission,
    lang.student,
    lang.marks,
    lang.max,
    lang.percentage,
    lang.grade,
    lang.rank,
    lang.remarks,
    lang.status,
  ];
  const reportKeys = [
    "no",
    "admission",
    "name",
    "marks",
    "max",
    "percentage",
    "grade",
    "rank",
    "remarks",
    "status",
  ];

  const printResults = () => {
    if (!selectedExam || !selectedClass) return;
    const w = window.open("", "_blank");
    if (!w) return;

    const head = reportHeaders.map((h) => `<th>${esc(h)}</th>`).join("");
    const body = reportRows()
      .map(
        (r: Record<string, any>) =>
          `<tr>${reportKeys.map((k) => `<td>${esc(r[k])}</td>`).join("")}</tr>`
      )
      .join("");

    w.document.write(`<html><head><title>${esc(lang.title)}</title><style>
      @page{size:A4 landscape;margin:12mm}
      body{font-family:Arial,sans-serif;padding:8px;color:#000}
      h1{font-size:18px;margin:0 0 4px}
      .meta{font-size:12px;margin-bottom:12px;line-height:1.6}
      table{border-collapse:collapse;width:100%;font-size:12px}
      th,td{border:1px solid #999;padding:6px;text-align:left}
      th{background:#eee}
    </style></head><body>
      <h1>${esc(selectedExam.exam_name)}</h1>
      <div class="meta">
        ${esc(lang.class)}: <b>${esc(selectedClass.class_name)}</b> &nbsp;|&nbsp;
        ${esc(lang.subject)}: <b>${esc(
      selectedSubject?.subject_name || "-"
    )}</b> &nbsp;|&nbsp;
        ${esc(lang.examDate)}: <b>${esc(selectedExam.exam_date || "-")}</b>
      </div>
      <table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
    </body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const printBulkPeriodReports = async (period: ReportPeriod) => {
    const reportItemsToPrint = selectedBulkReportItems;
    if (!selectedExam || !reportItemsToPrint.length) return;
    const w = window.open("", "_blank");
    if (!w) return;

    const targetSections: ClassInfo[] = [...new Map<string, ClassInfo>(reportItemsToPrint.map((x) => [x.classInfo.id, x.classInfo] as [string, ClassInfo])).values()];
    const settings = gradeReportSettings || {};
    const logoUrl = settings.showLogo === false ? "" : (settings.logo_url || schoolInfo?.logo_url || "");
    const schoolName = schoolInfo?.school_name || "SCHOOL NAME";
    const schoolAddress = [schoolInfo?.city, schoolInfo?.country || "Ethiopia"].filter(Boolean).join(", ");
    const yearLabel = selectedExam.academic_year || schoolAcademicYear || "—";
    const headerTitle = period === "sem1" ? "ACADEMIC GRADE REPORT — SEMESTER 1" : period === "sem2" ? "ACADEMIC GRADE REPORT — SEMESTER 2" : "ACADEMIC GRADE REPORT — ANNUAL";

    const sectionData = new Map<string, {subjects: SubjectInfo[]; components: AssessmentComponentRow[]; scores: StudentAssessmentScoreRow[]; scales: GradeScaleRow[]}>();
    for (const sec of targetSections) {
      const gradeKey = String(sec.grade || selectedExam.grade || "").trim().toLowerCase();
      const linkedIds = gradeSubjectLinks.filter((g) => String(g.grade || "").trim().toLowerCase() === gradeKey).map((g) => g.subject_id);
      const fallbackIds = assignments.filter((a) => a.class_id === sec.id).map((a) => a.subject_id);
      const subjectIds = [...new Set((linkedIds.length ? linkedIds : fallbackIds).filter(Boolean))];
      if (!subjectIds.length && selectedExam.subject_id) subjectIds.push(selectedExam.subject_id);
      const sectionSubjects = subjects.filter((sub) => subjectIds.includes(sub.id));
      let components: AssessmentComponentRow[] = [];
      let scores: StudentAssessmentScoreRow[] = [];
      let scales: GradeScaleRow[] = [];
      const cacheKey = `${selectedExam.id}:${sec.id}`;
      const cache = getStored<Record<string, any>>(getScopedCacheKey(), {});
      const cached = cache.assessmentDetails?.[cacheKey];
      if (!navigator.onLine && cached) {
        components = cached.components || [];
        scores = cached.scores || [];
        scales = cached.gradeScales || [];
      } else {
        const { data: linkRows } = await supabase.from("assessment_structure_classes").select("structure_id").eq("class_id", sec.id);
        const linkIdsForSection = (linkRows || []).map((x: any) => x.structure_id).filter(Boolean);
        let structureId = selectedExam.assessment_structure_id || "";
        if (!structureId && linkIdsForSection.length) {
          const { data: structures } = await supabase.from("assessment_structures").select("id, version").eq("school_id", schoolId).eq("academic_year", yearLabel).eq("status", "active").in("id", linkIdsForSection).order("version", {ascending:false}).limit(1);
          structureId = structures?.[0]?.id || "";
        }
        if (structureId) {
          const [componentRes, scoreRes, scaleRes] = await Promise.all([
            supabase.from("assessment_components").select("id, structure_id, component_name, component_code, max_marks, sort_order").eq("structure_id", structureId).order("sort_order", {ascending:true}),
            supabase.from("student_assessment_scores").select("id, school_id, structure_id, component_id, student_id, class_id, subject_id, semester, marks, is_absent, is_excused, result_status, remarks").eq("school_id", schoolId).eq("structure_id", structureId).eq("class_id", sec.id),
            supabase.from("grading_scales").select("id, grade_label, min_percentage, max_percentage, grade_description, sort_order").eq("school_id", schoolId).eq("academic_year", yearLabel).order("sort_order", {ascending:true}),
          ]);
          if (componentRes.error) throw componentRes.error;
          if (scoreRes.error) throw scoreRes.error;
          components = (componentRes.data || []).map((c: any) => ({...c, max_marks:Number(c.max_marks || 0), sort_order:Number(c.sort_order || 0)}));
          scores = (scoreRes.data || []) as StudentAssessmentScoreRow[];
          scales = (scaleRes.data || []).map((g: any) => ({...g, min_percentage:Number(g.min_percentage), max_percentage:Number(g.max_percentage), sort_order:Number(g.sort_order || 0)}));
          saveStored(getScopedCacheKey(), {...cache, assessmentDetails:{...(cache.assessmentDetails || {}), [cacheKey]:{components, scores, gradeScales:scales}}});
        }
      }
      sectionData.set(sec.id, {subjects:sectionSubjects, components, scores, scales});
    }

    const gradeFor = (pct: number | null, scales: GradeScaleRow[]) => {
      if (pct === null) return "—";
      const found = scales.find((g) => pct >= g.min_percentage && pct <= g.max_percentage);
      if (found) return found.grade_label;
      return pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : pct >= 50 ? "D" : "F";
    };
    const escAttr = (v: unknown) => esc(v);
    const sheetsHtml = reportItemsToPrint.map((item, idx) => {
      const data = sectionData.get(item.classInfo.id)!;
      const components = data.components;
      const maxTotal = components.reduce((sum, c) => sum + Number(c.max_marks || 0), 0);
      const subjectRows = data.subjects.map((subj) => {
        const semResult = (sem: number) => {
          if (!components.length || maxTotal <= 0) return null;
          let total = 0;
          for (const component of components) {
            const score = data.scores.find((sc) => sc.student_id === item.student.id && sc.subject_id === subj.id && sc.component_id === component.id && Number(sc.semester) === sem);
            if (!score || (!score.is_absent && !score.is_excused && score.marks == null)) return null;
            // Both ABS and EXC count as zero; they remain completed assessment entries.
            total += score.is_absent || score.is_excused ? 0 : Number(score.marks || 0);
          }
          return {total, pct:Number(((total / maxTotal) * 100).toFixed(1))};
        };
        const s1 = semResult(1);
        const s2 = semResult(2);
        if (period === "sem1" || period === "sem2") {
          const current = period === "sem1" ? s1 : s2;
          return `<tr><td>${esc(subj.subject_name)}</td><td>${esc(current ? current.total : "—")}</td><td>${esc(maxTotal || "—")}</td><td>${esc(current ? `${current.pct}%` : "—")}</td><td>${esc(gradeFor(current?.pct ?? null, data.scales))}</td></tr>`;
        }
        const annualPct = s1 && s2 ? Number(((s1.pct + s2.pct) / 2).toFixed(1)) : null;
        return `<tr><td>${esc(subj.subject_name)}</td><td>${esc(s1 ? s1.pct + "%" : "—")}</td><td>${esc(s2 ? s2.pct + "%" : "—")}</td><td><b>${esc(annualPct === null ? "—" : `${annualPct}%`)}</b></td><td>${esc(gradeFor(annualPct, data.scales))}</td></tr>`;
      }).join("");
      const tableHead = period === "annual" ? "<tr><th>SUBJECT</th><th>SEMESTER 1</th><th>SEMESTER 2</th><th>ANNUAL AVG</th><th>GRADE</th></tr>" : "<tr><th>SUBJECT</th><th>MARKS</th><th>MAX MARKS</th><th>PERCENTAGE</th><th>GRADE</th></tr>";
      const studentAttendance = "—";
      return `<section class="sheet${idx < reportItemsToPrint.length - 1 ? " page-break" : ""}">
        <header class="school-head">${logoUrl ? `<img class="logo" src="${escAttr(logoUrl)}" />` : `<div class="logo-fallback">M</div>`}<div class="school-title"><h1>${esc(schoolName)}</h1><strong>Excellence in Education</strong><div>${esc(schoolAddress)}</div></div><div class="erp-mark">MAAMULX<br/><small>SCHOOL ERP</small></div></header>
        <h2>${esc(headerTitle)}</h2><div class="year-line">ACADEMIC YEAR: ${esc(yearLabel)} · ${esc(calendarSystem === "ethiopian" ? "ETHIOPIAN CALENDAR" : "GREGORIAN CALENDAR")} · CLASS: ${esc(item.classInfo.class_name)}</div>
        <div class="student-info"><div><b>Student Name:</b> ${esc(getStudentName(item.student))}</div><div><b>Student ID:</b> ${esc(item.student.admission_number || "—")}</div><div><b>Grade:</b> ${esc(item.classInfo.grade || selectedExam.grade || "—")}</div></div>
        <table><thead>${tableHead}</thead><tbody>${subjectRows}</tbody></table>
        <div class="summary"><div><b>Semester 1 Avg:</b> ${period === "sem2" ? "—" : "Calculated per subject"}</div><div><b>Semester 2 Avg:</b> ${period === "sem1" ? "—" : "Calculated per subject"}</div><div><b>Overall GPA:</b> —</div><div><b>Attendance:</b> ${studentAttendance}</div></div>
        <div class="signature"><span>Principal Signature: __________________________</span><span>Date: ${esc(formatSchoolDate(new Date().toISOString()))}</span></div>
        <footer><b>Powered by MaamulX School ERP</b><span>${esc(schoolName)} · ${esc(schoolInfo?.website || "")}</span></footer>
      </section>`;
    }).join("");
    w.document.write(`<!doctype html><html><head><title>${esc(headerTitle)}</title><style>
      @page{size:A4 portrait;margin:8mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#111827;margin:0;background:#fff}.sheet{position:relative;min-height:277mm;padding:8mm 7mm 16mm;page-break-inside:avoid}.page-break{page-break-after:always}.school-head{display:flex;align-items:center;gap:14px;border-bottom:3px solid #1d4f91;padding-bottom:9px}.logo,.logo-fallback{width:76px;height:76px;object-fit:contain;border:3px solid #2563eb;border-radius:16px;padding:4px}.logo-fallback{display:grid;place-items:center;font-size:40px;font-weight:900;color:#1d4f91}.school-title{flex:1}.school-title h1{font-size:26px;margin:0;color:#10244b;letter-spacing:.3px}.school-title strong{display:block;color:#1d4f91;font-size:14px;margin:2px 0 5px}.school-title div{font-size:12px}.erp-mark{writing-mode:vertical-rl;transform:rotate(180deg);font-size:20px;font-weight:900;letter-spacing:4px;color:#cbd5e1;text-align:center}.erp-mark small{font-size:10px;letter-spacing:2px}.sheet h2{text-align:center;font-size:21px;margin:15px 0 4px;color:#10244b}.year-line{text-align:center;font-size:12px;font-weight:800;margin-bottom:16px}.student-info{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin:0 0 16px;font-size:13px}.student-info div{border-bottom:1px solid #94a3b8;padding:5px 0}.student-info b{color:#10244b}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #24466f;padding:9px 7px;text-align:center}th{background:#10244b;color:#fff;font-size:11px}td:first-child,th:first-child{text-align:left}.summary{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:20px;font-size:12px;font-weight:700}.signature{display:flex;justify-content:space-between;margin-top:38px;font-size:12px}.signature span{min-width:42%}footer{position:absolute;bottom:0;left:7mm;right:7mm;background:#0d1c3c;color:white;padding:10px 14px;display:flex;justify-content:space-between;font-size:10px}@media screen{body{background:#e5e7eb}.sheet{background:white;max-width:210mm;margin:10px auto;box-shadow:0 2px 12px #0002}}@media print{.sheet{margin:0;box-shadow:none}}
    </style></head><body>${sheetsHtml}</body></html>`);
    w.document.close(); w.focus(); w.print();
  };

  const exportCsv = () => {
    if (!selectedExam || !selectedClass) return;
    const lines = [reportHeaders.join(",")].concat(
      reportRows().map((r: Record<string, any>) =>
        reportKeys
          .map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
    );
    const blob = new Blob(["\ufeff" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${selectedExam.exam_name}-${selectedClass.class_name}.csv`.replace(
      /\s+/g,
      "_"
    );
    a.click();
    URL.revokeObjectURL(a.href);
  };

  /* =======================================================
     STYLES
  ======================================================= */

  const pageClass = isDark
    ? "min-h-screen bg-[#0B1120] text-slate-100"
    : "min-h-screen bg-[#F8FAFC] text-slate-800";

  const cardClass = isDark
    ? "rounded-2xl border border-blue-500/25 bg-[#111827]/95 shadow-lg shadow-black/10"
    : "rounded-2xl border border-blue-100 bg-white/95 shadow-sm";

  const inputClass = isDark
    ? "border border-slate-700 bg-[#1F2937] text-white placeholder:text-slate-500 focus:border-blue-500"
    : "border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-blue-500";

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";

  const buttonPrimary =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

  const buttonSecondary = isDark
    ? "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
    : "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50";

  const statusColor = (status?: string | null) => {
    switch (status) {
      case "submitted":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "approved":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "published":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "locked":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  const actionLabel = (action: string) =>
    action === "submitted"
      ? lang.actionSubmitted
      : action === "approved"
      ? lang.actionApproved
      : action === "rejected"
      ? lang.actionRejected
      : action === "published"
      ? lang.actionPublished
      : lang.actionLocked;

  const examLabel = (exam: Exam) => {
    const subject = subjects.find((s) => s.id === exam.subject_id)?.subject_name;
    return [exam.exam_name, subject, exam.grade].filter(Boolean).join(" — ");
  };

  if (!allowed) {
    return mode === "entry" ? (
      <div className={`${cardClass} flex items-center gap-3 p-4`}>
        <Lock className="h-6 w-6 shrink-0 text-rose-500" />
        <div>
          <h2 className="text-sm font-bold">{lang.title}</h2>
          <p className={`text-xs ${mutedText}`}>{lang.noPermission}</p>
        </div>
      </div>
    ) : (
      <div className={`${pageClass} flex items-center justify-center p-6`}>
        <div className={`${cardClass} max-w-md p-8 text-center space-y-3`}>
          <Lock className="mx-auto h-10 w-10 text-rose-500" />
          <h2 className="text-lg font-bold">{lang.title}</h2>
          <p className={`text-sm ${mutedText}`}>{lang.noPermission}</p>
        </div>
      </div>
    );
  }

  return (
<div
  id="exam-erp-root"
  className={`relative min-h-screen w-full max-w-none mx-0 px-2 sm:px-3 lg:px-5 py-5 sm:py-7 space-y-4 sm:space-y-6 transition-colors duration-300 overflow-x-hidden font-sans ${
    darkMode
      ? "bg-[#0B1120] text-[#F8FAFC]"
      : "bg-[#F8FAFC] text-[#0F172A]"
  }`}
>
      {mode !== "entry" && <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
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
      </div>}

<div
  className={`w-full max-w-none min-w-0 mx-0 px-2.5 py-3 sm:px-5 sm:py-5 lg:px-6 lg:py-6 rounded-2xl border shadow-sm relative overflow-hidden ${
    darkMode
      ? "bg-[#0B1120]/95 border-blue-500/30"
      : "bg-white border-blue-200"
  }`}
>
<div className="w-full min-w-0 space-y-4 sm:space-y-5 relative z-10">
       {mode === "entry" && (
            <div className="flex flex-col gap-3 border-b border-slate-500/15 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${isDark ? "border-blue-400/25 bg-blue-500/15 text-blue-400" : "border-blue-200 bg-blue-50 text-blue-600"}`}>
                  <GraduationCap size={19} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-black tracking-tight sm:text-lg">{lang.formalExam}</h3>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${isDark ? "border-blue-500/25 bg-blue-500/15 text-blue-300" : "border-blue-200 bg-blue-50 text-blue-700"}`}>
                    Scheduled Exams
                  </span>
                </div>
              </div>
              <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border px-3 py-2 text-[10px] font-bold sm:text-[11px] ${isDark ? "border-blue-500/20 bg-blue-500/5 text-blue-200" : "border-blue-100 bg-blue-50/80 text-blue-800"}`}>
                <span>Total: {formalStatusCounts.total}</span><span className="opacity-40">·</span>
                <span>Draft: {formalStatusCounts.draft}</span><span className="opacity-40">·</span>
                <span>Submitted: {formalStatusCounts.submitted}</span><span className="opacity-40">·</span>
                <span>Approved: {formalStatusCounts.approved}</span><span className="opacity-40">·</span>
                <span>Rejected: {formalStatusCounts.rejected}</span>
              </div>
            </div>
          )}
          {/* Standalone view keeps its own title and online controls; embedded entry uses the unified header above. */}
          <div className={`flex min-w-0 flex-col justify-between gap-4 lg:flex-row lg:items-center ${mode === "entry" ? "hidden" : ""}`}>
            {mode !== "entry" && <div className="flex min-w-0 items-start gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  darkMode
                    ? "border border-blue-400/20 bg-blue-500/15 text-blue-300"
                    : "border border-blue-200 bg-blue-100 text-blue-700"
                }`}
              >
                <GraduationCap size={27} />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">
                  {lang.title}
                </h1>
                <p className={`mt-1 text-sm ${mutedText}`}>{lang.subtitle}</p>
              </div>
            </div>}

            {mode !== "entry" && <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:gap-3">
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-bold ${
                  online
                    ? isDark
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : isDark
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                    : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    online ? "animate-pulse bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                {online ? lang.online : lang.offline}
                {syncing ? " · Syncing" : ""}
              </span>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className={`${buttonSecondary} shrink-0 whitespace-nowrap`}
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin text-blue-400" : ""}
                />
                <span>{refreshing ? lang.refreshing : lang.refresh}</span>
              </button>

              {(
                <button
                  type="button"
                  onClick={printResults}
                  disabled={!selectedClass}
                  className={`${buttonPrimary} shrink-0 whitespace-nowrap`}
                >
                  <Printer size={16} />
                  {lang.print}
                </button>
              )}
            </div>}
          </div>

          {/* ALERTS */}
          {message && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-500">
              <CheckCircle2 size={17} />
              <span>{message}</span>
              <button onClick={() => setMessage("")} className="ml-auto">
                <X size={16} />
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
              <AlertCircle size={17} />
              <span>{error}</span>
              <button onClick={() => setError("")} className="ml-auto">
                <X size={16} />
              </button>
            </div>
          )}

          {/* RESULTS OVERVIEW — not shown inside Exam Entry */}
          {mode !== "entry" && <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[
              {
                label: lang.students,
                value: sectionStudents.length,
                icon: Users,
                color: "text-cyan-500",
              },
              {
                label: lang.entered,
                value: enteredCount,
                icon: ClipboardList,
                color: "text-blue-500",
              },
              {
                label: lang.passed,
                value: passedCount,
                icon: CheckCircle2,
                color: "text-emerald-500",
              },
              {
                label: lang.failed,
                value: failedCount,
                icon: AlertCircle,
                color: "text-red-500",
              },
              
              {
                label: lang.average,
                value: averagePct !== null ? `${averagePct.toFixed(1)}%` : "-",
                icon: GraduationCap,
                color: "text-indigo-500",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className={`${cardClass} p-4`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-medium ${mutedText}`}>
                      {item.label}
                    </span>
                    <Icon size={19} className={item.color} />
                  </div>
                  <p className="mt-3 text-2xl font-bold tabular-nums">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>}

          {/* RESULTS NAVIGATION — hidden in the Exam Entry workspace */}
          {mode !== "entry" && selectedExam && selectedClass && (
            <div className={`${cardClass} p-2`}>
              <div role="tablist" aria-label="Exam workspace" className="grid grid-cols-3 gap-2">
                {([
                  { id: "results", label: lang.resultsTab, Icon: ClipboardList },
                  { id: "grade", label: lang.gradeReport, Icon: BarChart3 },
                  { id: "reports", label: lang.examReportsTab, Icon: FileSpreadsheet },
                ] as const).map(({ id, label, Icon }) => (
                  <button key={id} type="button" role="tab" aria-selected={activeReportTab === id}
                    onClick={() => setActiveReportTab(id)}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${activeReportTab === id ? "bg-blue-600 text-white shadow-sm" : isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-600 hover:bg-slate-100"}`}>
                    <Icon size={16} /> <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* EXAM + SECTION SELECTOR */}
          <div className={`${cardClass} space-y-4 p-4 sm:p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="text-blue-500" size={19} />
                <h2 className="font-bold">Search Marks Register</h2>
              </div>
              {isTeacher && (
                <button
                  type="button"
                  onClick={() => {
                    setExamSemesterFilter("all");
                    setBranchFilter("all");
                    setGradeFilter("all");
                    setSelectedExamId("");
                    setSelectedClassId("");
                    setFormalFiltersApplied(false);
                  }}
                  className="text-xs font-semibold text-blue-500 hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${isOwner ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
              <label className="block"><span className={`mb-1.5 block text-xs font-semibold ${mutedText}`}>Semester</span>
                <select value={examSemesterFilter} onChange={(e) => { setExamSemesterFilter(e.target.value); setSelectedExamId(""); setSelectedClassId(""); setFormalFiltersApplied(false); }} className={`${inputClass} w-full rounded-xl px-3 py-2.5 text-sm`}>
                  <option value="all">All semesters</option>{semesterOptions.map((sem) => <option key={sem} value={sem}>{/^\\d+$/.test(sem) ? `Semester ${sem}` : sem}</option>)}
                </select>
              </label>
              <label className="block"><span className={`mb-1.5 block text-xs font-semibold ${mutedText}`}>Exam Name</span>
                <select value={selectedExamId} onChange={(e) => { setSelectedExamId(e.target.value); setSelectedClassId(""); setFormalFiltersApplied(false); }} className={`${inputClass} w-full rounded-xl px-3 py-2.5 text-sm`}>
                  <option value="">Select exam</option>{visibleExams.map((exam) => <option key={exam.id} value={exam.id}>{examLabel(exam)}</option>)}
                </select>
              </label>
              {isOwner && <label className="block"><span className={`mb-1.5 block text-xs font-semibold ${mutedText}`}>Branch</span>
                <select value={branchFilter} onChange={(e) => { setBranchFilter(e.target.value); setGradeFilter("all"); setSelectedClassId(""); setFormalFiltersApplied(false); }} className={`${inputClass} w-full rounded-xl px-3 py-2.5 text-sm`}>
                  <option value="all">All branches</option>{branchFilterOptions.map((branch) => <option key={branch.id} value={branch.id}>{branch.branch_name}</option>)}
                </select>
              </label>}
              <label className="block"><span className={`mb-1.5 block text-xs font-semibold ${mutedText}`}>Grade</span>
                <select value={gradeFilter} onChange={(e) => { setGradeFilter(e.target.value); setSelectedClassId(""); setFormalFiltersApplied(false); }} className={`${inputClass} w-full rounded-xl px-3 py-2.5 text-sm`}>
                  <option value="all">All grades</option>{gradeFilterOptions.map((grade) => <option key={grade} value={grade}>{grade}</option>)}
                </select>
              </label>

            </div>
            {isTeacher && (
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormalFiltersApplied(Boolean(selectedExamId))}
                  disabled={!selectedExamId}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Search
                </button>
              </div>
            )}
            {visibleExams.length === 0 ? (
              <div
                className={`rounded-xl border border-dashed p-8 text-center ${
                  isDark ? "border-slate-700" : "border-slate-200"
                }`}
              >
                <ClipboardList
                  className={`mx-auto mb-3 h-9 w-9 ${mutedText}`}
                />
                <p className={`text-sm ${mutedText}`}>
                  {isTeacher ? lang.noAssignments : lang.noExams}
                </p>
              </div>
            ) : (
              <div className="hidden grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="relative">
                  <select
                    value={selectedExamId}
                    onChange={(event) => setSelectedExamId(event.target.value)}
                    className={`${inputClass} w-full appearance-none rounded-xl px-4 py-3 pr-10 text-sm outline-none`}
                  >
                    {visibleExams.map((exam) => (
                      <option key={exam.id} value={exam.id}>
                        {examLabel(exam)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={17}
                    className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${mutedText}`}
                  />
                </div>

                {selectedExam && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold ${statusColor(
                        sectionStatus
                      )}`}
                    >
                      {statusLabel(sectionStatus)}
                    </span>
                    <span
                      className={`rounded-lg px-3 py-2 text-xs ${
                        isDark ? "bg-slate-800" : "bg-slate-100"
                      }`}
                    >
                      {lang.maxMarks}: {selectedExam.max_marks}
                    </span>
                    <span
                      className={`rounded-lg px-3 py-2 text-xs ${
                        isDark ? "bg-slate-800" : "bg-slate-100"
                      }`}
                    >
                      {lang.passingMarks}: {selectedExam.passing_marks ?? "-"}
                    </span>
                  </div>
                )}
              </div>
            )}

            {selectedExam && (!isTeacher || formalFiltersApplied) && (
              <>
                <MobileTabScroller label={lang.section}>
                <div
                  role="tablist"
                  aria-label={lang.section}
                  className={`exam-mobile-tabs flex w-max min-w-full gap-2 border-b pb-2 animate-[caFadeIn_220ms_ease-out] ${
                    isDark ? "border-slate-700" : "border-slate-200"
                  }`}
                >
                  {filteredSections.length === 0 && (
                    <p className={`text-sm ${mutedText}`}>{lang.noSections}</p>
                  )}
                  {filteredSections.map((c) => {
                    const st = statusForSection(c.id);
                    const active = selectedClassId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedClassId(c.id)}
                        className={`inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-t-xl border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "border-blue-600 bg-blue-600/10 text-blue-600"
                            : isDark
                            ? "border-transparent text-slate-300 hover:bg-slate-800"
                            : "border-transparent text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {c.class_name}
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            active
                              ? "border-blue-500/30 bg-blue-600 text-white"
                              : statusColor(st)
                          }`}
                        >
                          {statusLabel(st)}
                        </span>
                      </button>
                    );
                  })}
                </div>
                </MobileTabScroller>

                <div
                  className={`grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-2 lg:grid-cols-4 ${
                    isDark ? "border-slate-800" : "border-slate-100"
                  }`}
                >
                  <div>
                    <p className={`text-xs ${mutedText}`}>{lang.class}</p>
                    <p className="mt-1 text-sm font-semibold">
                      {selectedClass?.class_name || "-"}
                    </p>
                  </div>
                  <div>
                    <p className={`text-xs ${mutedText}`}>{lang.subject}</p>
                    <p className="mt-1 text-sm font-semibold">
                      {selectedSubject?.subject_name || "-"}
                    </p>
                  </div>
                  <div>
                    <p className={`text-xs ${mutedText}`}>{lang.examDate}</p>
                    <p className="mt-1 text-sm font-semibold">
                      {selectedExam.exam_date || "-"}
                    </p>
                  </div>
                  <div>
                    <p className={`text-xs ${mutedText}`}>
                      {lang.highest} / {lang.lowest}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {highest ?? "-"} / {lowest ?? "-"}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Wait for teacher to apply the selected exam and filters */}
          {isTeacher && selectedExam && !formalFiltersApplied && (
            <div className={`${cardClass} p-6 text-center text-sm ${mutedText}`}>
              Select your exam and filters, then press Search to load the marks register.
            </div>
          )}

          {/* MAIN WORKSPACE WITH 3 TABS */}
          {selectedExam && selectedClass && (!isTeacher || formalFiltersApplied) && (
            <div className={`${cardClass} overflow-hidden`}>
              <div className="hidden">
                <div
                  role="tablist"
                  className={`flex w-full gap-2 overflow-x-auto border-b ${
                    isDark ? "border-slate-700" : "border-slate-200"
                  }`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeReportTab === "results"}
                    onClick={() => setActiveReportTab("results")}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                      activeReportTab === "results"
                        ? "border-blue-600 bg-blue-600/10 text-blue-500"
                        : `border-transparent ${mutedText} hover:bg-slate-500/10`
                    }`}
                  >
                    <ClipboardList size={16} /> {lang.resultsTab}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeReportTab === "grade"}
                    onClick={() => setActiveReportTab("grade")}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                      activeReportTab === "grade"
                        ? "border-blue-600 bg-blue-600/10 text-blue-500"
                        : `border-transparent ${mutedText} hover:bg-slate-500/10`
                    }`}
                  >
                    <BarChart3 size={16} /> {lang.gradeReport}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeReportTab === "reports"}
                    onClick={() => setActiveReportTab("reports")}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                      activeReportTab === "reports"
                        ? "border-blue-600 bg-blue-600/10 text-blue-500"
                        : `border-transparent ${mutedText} hover:bg-slate-500/10`
                    }`}
                  >
                    <FileSpreadsheet size={16} /> {lang.examReportsTab}
                  </button>
                </div>
              </div>
              <div className="space-y-4 border-b border-inherit p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="font-bold">{mode === "entry" ? lang.studentMarksEntry : lang.resultSummary}</h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      {selectedExam.exam_name} · {selectedClass.class_name}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mode === "entry" && (
                      <>
                        <div className="relative min-w-[190px] flex-1 sm:flex-none">
                          <Search size={15} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
                          <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by name / activity"
                            aria-label="Search students by name or activity"
                            className={`${inputClass} w-full rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none`}
                          />
                        </div>
                        <select
                          value={formalSortOrder}
                          onChange={(event) => setFormalSortOrder(event.target.value)}
                          aria-label="Sort students"
                          className={`${inputClass} rounded-xl px-3 py-2.5 text-sm outline-none`}
                        >
                          <option value="name-asc">Name A–Z</option>
                          <option value="name-desc">Name Z–A</option>
                          <option value="date-desc">Newest first</option>
                          <option value="date-asc">Oldest first</option>
                        </select>
                      </>
                    )}
                    <div className="relative">
                      <Filter
                        size={15}
                        className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`}
                      />
                      <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                        className={`${inputClass} rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none`}
                      >
                        <option value="all">{lang.all}</option>
                        <option value="draft">{lang.draft}</option>
                        <option value="submitted">{lang.submittedStatus}</option>
                        <option value="approved">{lang.approvedStatus}</option>
                        <option value="published">{lang.publishedStatus}</option>
                        <option value="locked">{lang.locked}</option>
                      </select>
                    </div>

                    {mode !== "entry" && (
                      <button
                        type="button"
                        onClick={exportCsv}
                        disabled={!selectedClass}
                        className={`${buttonSecondary} shrink-0 whitespace-nowrap`}
                      >
                        <Download size={16} />
                        {lang.exportCsv}
                      </button>
                    )}
                  </div>
                </div>

                {(sectionStatus !== "draft" ||
                  isAdmin ||
                  lastReview?.action === "rejected") && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs font-semibold ${statusColor(
                      sectionStatus
                    )}`}
                  >
                    {sectionStatus === "draft" && isAdmin && lang.waitingTeacher}
                    {sectionStatus === "draft" &&
                      isTeacher &&
                      lastReview?.action === "rejected" && (
                        <span>
                          {lang.returnedTitle}: {lastReview.note || "-"}
                        </span>
                      )}
                    {sectionStatus === "submitted" && lang.submittedWaiting}
                    {sectionStatus === "approved" && lang.approvedWaiting}
                    {sectionStatus === "published" && lang.publishedInfo}
                    {sectionStatus === "locked" && lang.lockedInfo}
                    {lastReview && (
                      <span className={`ml-3 font-normal ${mutedText}`}>
                        {lang.lastAction}: {actionLabel(lastReview.action)} ·{" "}
                        {formatSchoolDate(lastReview.acted_at)}
                      </span>
                    )}
                  </div>
                )}

              </div>

              {/* TAB 1: RESULTS */}
              {activeReportTab === "results" && (
                <>
                  {sectionStudents.length === 0 ? (
                    <div className="p-10 text-center">
                      <Users className={`mx-auto mb-3 h-9 w-9 ${mutedText}`} />
                      <p className={`text-sm ${mutedText}`}>{lang.noStudents}</p>
                    </div>
                  ) : (
                    <>
                      <div className="hidden overflow-x-auto xl:block">
                        <table className="w-full min-w-[1100px] text-left text-sm">
                          <thead
                            className={
                              isDark
                                ? "bg-[#1F2937] text-slate-300"
                                : "bg-slate-50 text-slate-600"
                            }
                          >
                            <tr>
                              <th className="px-4 py-3 text-xs font-bold">#</th>
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.admission}
                              </th>
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.student}
                              </th>
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.marks}
                              </th>
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.max}
                              </th>
                              {editable && (
                                <th className="px-4 py-3 text-xs font-bold">
                                  {lang.absShort} / {lang.excShort}
                                </th>
                              )}
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.percentage}
                              </th>
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.grade}
                              </th>
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.rank}
                              </th>
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.remarks}
                              </th>
                              <th className="px-4 py-3 text-xs font-bold">
                                {lang.status}
                              </th>
                              <th className="px-4 py-3 text-xs font-bold">
                                Grade Report
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-inherit">
                            {filteredStudents.map((student, index) => {
                              const result = getResult(student.id);
                              const away = !!(
                                result?.is_absent || result?.is_excused
                              );

                              return (
                                <tr
                                  key={student.id}
                                  className={
                                    isDark
                                      ? "hover:bg-slate-800/50"
                                      : "hover:bg-blue-50/50"
                                  }
                                >
                                  <td className={`px-4 py-3 ${mutedText}`}>
                                    {index + 1}
                                  </td>
                                  <td className="px-4 py-3 font-medium">
                                    {student.admission_number || "-"}
                                  </td>
                                  <td className="px-4 py-3 font-semibold">
                                    {getStudentName(student)}
                                  </td>
                                  <td className="px-4 py-3">
                                    {editable ? (
                                      <input
                                        type="number"
                                        min="0"
                                        max={selectedExam.max_marks}
                                        step="0.01"
                                        disabled={away}
                                        value={result?.marks ?? ""}
                                        onChange={(event) =>
                                          handleMarksChange(
                                            student,
                                            event.target.value
                                          )
                                        }
                                        className={`${inputClass} w-24 rounded-lg px-2.5 py-2 text-center outline-none disabled:opacity-40`}
                                      />
                                    ) : (
                                      <span className="font-semibold tabular-nums">
                                        {result?.is_absent
                                          ? lang.absent
                                          : result?.is_excused
                                          ? lang.excused
                                          : result?.marks ?? "-"}
                                      </span>
                                    )}
                                  </td>
                                  <td
                                    className={`px-4 py-3 font-semibold tabular-nums ${mutedText}`}
                                  >
                                    {selectedExam.max_marks}
                                  </td>
                                  {editable && (
                                    <td className="px-4 py-3">
                                      <div className="flex items-center gap-3 text-xs">
                                        <label className="flex cursor-pointer items-center gap-1">
                                          <input
                                            type="checkbox"
                                            checked={!!result?.is_absent}
                                            onChange={(e) =>
                                              updateResult(student, {
                                                is_absent: e.target.checked,
                                                is_excused: false,
                                              })
                                            }
                                            className="accent-blue-600"
                                          />
                                          {lang.absShort}
                                        </label>
                                        <label className="flex cursor-pointer items-center gap-1">
                                          <input
                                            type="checkbox"
                                            checked={!!result?.is_excused}
                                            onChange={(e) =>
                                              updateResult(student, {
                                                is_excused: e.target.checked,
                                                is_absent: false,
                                              })
                                            }
                                            className="accent-blue-600"
                                          />
                                          {lang.excShort}
                                        </label>
                                      </div>
                                    </td>
                                  )}
                                  <td className="px-4 py-3 tabular-nums">
                                    {result?.percentage != null
                                      ? `${Number(result.percentage).toFixed(1)}%`
                                      : "-"}
                                  </td>
                                  <td className="px-4 py-3 font-bold">
                                    {editable ? (
                                      <input
                                        type="text"
                                        maxLength={12}
                                        value={result?.grade ?? ""}
                                        disabled={away}
                                        placeholder="—"
                                        onChange={(e) =>
                                          updateResult(student, {
                                            grade: e.target.value.trim() || null,
                                          })
                                        }
                                        className={`${inputClass} w-20 rounded-lg px-2 py-2 text-center text-xs outline-none disabled:opacity-40`}
                                      />
                                    ) : (
                                      result?.grade || "-"
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    {rankMap.get(student.id) ?? "-"}
                                  </td>
                                  <td className="px-4 py-3">
                                    {editable ? (
                                      <input
                                        value={result?.remarks ?? ""}
                                        placeholder={lang.remarksPlaceholder}
                                        onChange={(e) =>
                                          updateResult(student, {
                                            remarks: e.target.value || null,
                                          })
                                        }
                                        className={`${inputClass} w-44 rounded-lg px-2.5 py-2 text-xs outline-none`}
                                      />
                                    ) : (
                                      <span className={`text-xs ${mutedText}`}>
                                        {result?.remarks || "-"}
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusColor(
                                        result?.result_status
                                      )}`}
                                    >
                                      {statusLabel(result?.result_status)}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <button
                                      type="button"
                                      onClick={() => setReportStudent(student)}
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/30 px-3 py-2 text-xs font-semibold text-blue-500 hover:bg-blue-500/10"
                                    >
                                      <Eye size={14} />
                                      {lang.preview}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:hidden">
                        {filteredStudents.map((student, index) => {
                          const result = getResult(student.id);
                          const away = !!(
                            result?.is_absent || result?.is_excused
                          );
                          return (
                            <article
                              key={`mobile-${student.id}`}
                              className={`min-w-0 rounded-2xl border p-3 sm:p-4 ${
                                isDark
                                  ? "border-slate-700 bg-slate-900/70"
                                  : "border-slate-200 bg-white"
                              }`}
                            >
                              <div className="flex min-w-0 items-start justify-between gap-3">
                                <div className="flex min-w-0 items-start gap-2.5">
                                  <span
                                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                      isDark
                                        ? "bg-slate-800 text-slate-300"
                                        : "bg-slate-100 text-slate-600"
                                    }`}
                                  >
                                    {index + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <h3 className="break-words text-sm font-bold">
                                      {getStudentName(student)}
                                    </h3>
                                    <p
                                      className={`mt-0.5 break-all text-xs ${mutedText}`}
                                    >
                                      {lang.admission}:{" "}
                                      {student.admission_number || "-"}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold ${statusColor(
                                    result?.result_status
                                  )}`}
                                >
                                  {statusLabel(result?.result_status)}
                                </span>
                              </div>

                              <div className="mt-3 grid grid-cols-2 gap-2">
                                <div
                                  className={`min-w-0 rounded-xl p-2.5 ${
                                    isDark ? "bg-slate-800" : "bg-slate-50"
                                  }`}
                                >
                                  <p className={`text-[11px] ${mutedText}`}>
                                    {lang.marks}
                                  </p>
                                  {editable ? (
                                    <input
                                      type="number"
                                      min="0"
                                      max={selectedExam.max_marks}
                                      step="0.01"
                                      inputMode="decimal"
                                      disabled={away}
                                      value={result?.marks ?? ""}
                                      onChange={(event) =>
                                        handleMarksChange(
                                          student,
                                          event.target.value
                                        )
                                      }
                                      className={`${inputClass} mt-1 w-full min-w-0 rounded-lg px-2.5 py-2 text-center text-sm outline-none disabled:opacity-40`}
                                    />
                                  ) : (
                                    <p className="mt-1 break-words text-base font-bold tabular-nums">
                                      {result?.is_absent
                                        ? lang.absent
                                        : result?.is_excused
                                        ? lang.excused
                                        : result?.marks ?? "-"}
                                    </p>
                                  )}
                                </div>
                                <div
                                  className={`min-w-0 rounded-xl p-2.5 ${
                                    isDark ? "bg-slate-800" : "bg-slate-50"
                                  }`}
                                >
                                  <p className={`text-[11px] ${mutedText}`}>
                                    {lang.percentage}
                                  </p>
                                  <p className="mt-1 text-base font-bold tabular-nums">
                                    {result?.percentage != null
                                      ? `${Number(result.percentage).toFixed(1)}%`
                                      : "-"}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => setReportStudent(student)}
                                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-blue-500/30 px-3 py-2.5 text-xs font-semibold text-blue-500 hover:bg-blue-500/10"
                              >
                                <Eye size={15} />
                                {lang.gradeReport}
                              </button>
                            </article>
                          );
                        })}
                      </div>
                    </>
                  )}
                </>
              )}

              {/* TAB 2: GRADE REPORT (GRADE SUBJECTS + ASSESSMENT BREAKDOWN + POPUP MODAL PREVIEW) */}
              {activeReportTab === "grade" && (
                <div className="space-y-5 p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-bold">{lang.gradeReport}</h3>
                      <p className={`mt-1 text-xs ${mutedText}`}>
                        {selectedClass.class_name} · Grade{" "}
                        {selectedClass.grade || selectedExam.grade || "—"} ·{" "}
                        {gradeSubjectsForClass.length} Subjects ·{" "}
                        {totalAssessmentMax} Assessment Total
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {[1, 2].map((sem) => (
                        <button
                          key={sem}
                          type="button"
                          onClick={() => setGradeReportSemester(sem)}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                            gradeReportSemester === sem
                              ? "border-blue-600 bg-blue-600 text-white"
                              : isDark
                              ? "border-slate-700 bg-slate-800 text-slate-300"
                              : "border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          Semester {sem}
                        </button>
                      ))}
                    </div>
                  </div>

                  {assessmentComponents.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {assessmentComponents.map((comp) => (
                        <span
                          key={comp.id}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                            isDark
                              ? "border-blue-500/25 bg-blue-500/10 text-blue-200"
                              : "border-blue-200 bg-blue-50 text-blue-800"
                          }`}
                        >
                          {comp.component_name}: <b>{comp.max_marks}</b>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-xl border border-inherit">
                    <table className="w-full min-w-[780px] text-left text-sm">
                      <thead
                        className={
                          isDark
                            ? "bg-[#1F2937] text-slate-300"
                            : "bg-slate-50 text-slate-600"
                        }
                      >
                        <tr>
                          <th className="px-4 py-3 text-xs font-bold">#</th>
                          <th className="px-4 py-3 text-xs font-bold">
                            {lang.student}
                          </th>
                          <th className="px-4 py-3 text-xs font-bold">
                            {lang.subjectsEnteredMissing}
                          </th>
                          <th className="px-4 py-3 text-xs font-bold">
                            {lang.assessmentFilled}
                          </th>
                          <th className="px-4 py-3 text-xs font-bold">
                            {lang.average}
                          </th>
                          <th className="px-4 py-3 text-xs font-bold">
                            {lang.grade}
                          </th>
                          <th className="px-4 py-3 text-xs font-bold">{lang.preview}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-inherit">
                        {studentGradeMatrix.map((item, idx) => (
                          <tr
                            key={item.student.id}
                            className={
                              isDark
                                ? "hover:bg-slate-800/50"
                                : "hover:bg-blue-50/50"
                            }
                          >
                            <td className={`px-4 py-3 ${mutedText}`}>{idx + 1}</td>
                            <td className="px-4 py-3 font-semibold">
                              {getStudentName(item.student)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1.5">
                                {item.subjectBreakdowns.map((sb) => (
                                  <span
                                    key={sb.subject.id}
                                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                                      sb.missingComponents.length === 0 &&
                                      sb.totalComponents > 0
                                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                                        : "border-amber-500/30 bg-amber-500/10 text-amber-500"
                                    }`}
                                  >
                                    {sb.subject.subject_name}:{" "}
                                    {sb.enteredMarksSum}/
                                    {totalAssessmentMax || selectedExam.max_marks}
                                    {sb.missingComponents.length > 0
                                      ? ` (Missing: ${sb.missingComponents
                                          .map((m) => m.component.component_name)
                                          .join(", ")})`
                                      : ""}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold tabular-nums">
                              {item.totalFilledSlots}/{item.totalPossibleSlots}{" "}
                              {item.totalMissingSlots > 0 && (
                                <span className="text-xs text-amber-500">
                                  ({item.totalMissingSlots} {lang.missingCount})
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 font-bold tabular-nums">
                              {item.overallAvg !== null
                                ? `${item.overallAvg}%`
                                : "—"}
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {item.overallGrade}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewModalStudentId(item.student.id)
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 px-2.5 py-1.5 text-xs font-semibold text-blue-500 hover:bg-blue-500/10"
                              >
                                <Eye size={13} />
                                {lang.preview}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: EXAM REPORTS (SEMESTER 1, SEMESTER 2, ANNUAL AVERAGE, 1 SECTION OR GRADE) */}
              {activeReportTab === "reports" && (
                <div className="space-y-5 p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-inherit p-4 lg:flex-row lg:items-center">
                    <div className="space-y-1">
                      <h3 className="flex items-center gap-2 text-base font-bold">
                        <FileSpreadsheet size={18} className="text-blue-500" />
                        <span>{lang.examReportsTab}</span>
                      </h3>
                      <p className={`text-xs ${mutedText}`}>
                        {lang.bulkReportsHint}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReportScope("section")}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                          reportScope === "section"
                            ? "border-blue-600 bg-blue-600 text-white"
                            : isDark
                            ? "border-slate-700 bg-slate-800 text-slate-300"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        <Users size={15} />
                        <span>{lang.printAllInSection}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setReportScope("grade")}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                          reportScope === "grade"
                            ? "border-blue-600 bg-blue-600 text-white"
                            : isDark
                            ? "border-slate-700 bg-slate-800 text-slate-300"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        <Layers size={15} />
                        <span>{lang.printAllInGrade}</span>
                      </button>
                    </div>
                  </div>

                  <div className={`rounded-2xl border p-4 ${isDark ? "border-slate-700 bg-slate-900/50" : "border-slate-200 bg-slate-50"}`}>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div><h4 className="text-sm font-bold">Select students</h4><p className={`text-xs ${mutedText}`}>{selectedBulkReportItems.length} of {bulkReportItems.length} selected</p></div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setSelectedReportStudentIds(bulkReportItems.map((x) => x.student.id))} className="rounded-lg border border-blue-500/30 px-3 py-2 text-xs font-semibold text-blue-500 hover:bg-blue-500/10">Select all</button>
                        <button type="button" onClick={() => setSelectedReportStudentIds([])} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${isDark ? "border-slate-700 text-slate-300" : "border-slate-200 text-slate-600"}`}>Clear</button>
                      </div>
                    </div>
                    <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
                      {bulkReportItems.map((item) => {
                        const checked = selectedReportStudentIds.includes(item.student.id);
                        return <label key={`${item.classInfo.id}:${item.student.id}`} className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${isDark ? "hover:bg-slate-800" : "hover:bg-white"}`}>
                          <input type="checkbox" checked={checked} onChange={(e) => setSelectedReportStudentIds((prev) => e.target.checked ? [...prev, item.student.id] : prev.filter((id) => id !== item.student.id))} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                          <span className="min-w-0 flex-1 truncate font-medium">{getStudentName(item.student)}</span>
                          <span className={`text-xs ${mutedText}`}>{item.classInfo.grade || "—"} · {item.classInfo.section || item.classInfo.class_name}</span>
                        </label>;
                      })}
                      {!bulkReportItems.length && <p className={`py-6 text-center text-sm ${mutedText}`}>No students match the selected filters.</p>}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => printBulkPeriodReports("sem1")}
                      disabled={!selectedBulkReportItems.length}
                      className={buttonSecondary}
                    >
                      <Printer size={16} />
                      <span>{lang.printSemesterOne}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => printBulkPeriodReports("sem2")}
                      disabled={!selectedBulkReportItems.length}
                      className={buttonSecondary}
                    >
                      <Printer size={16} />
                      <span>{lang.printSemesterTwo}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => printBulkPeriodReports("annual")}
                      disabled={!selectedBulkReportItems.length}
                      className={buttonPrimary}
                    >
                      <Printer size={16} />
                      <span>{lang.printAnnual}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className={`${cardClass} p-4`}>
                      <p className={`text-xs ${mutedText}`}>
                        {lang.totalReportSheets}
                      </p>
                      <p className="mt-1.5 text-2xl font-bold tabular-nums">
                        {selectedBulkReportItems.length}
                      </p>
                    </div>
                    <div className={`${cardClass} p-4`}>
                      <p className={`text-xs ${mutedText}`}>
                        {lang.sectionsIncluded}
                      </p>
                      <p className="mt-1.5 text-2xl font-bold tabular-nums">
                        {reportScope === "grade" ? filteredSections.length : 1}
                      </p>
                    </div>
                    <div className={`${cardClass} p-4`}>
                      <p className={`text-xs ${mutedText}`}>{lang.gradeCourses}</p>
                      <p className="mt-1.5 text-2xl font-bold tabular-nums">
                        {gradeSubjectsForClass.length}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TEACHER CONTROLS */}
              {isTeacher && editable && (
                <div className="flex flex-col justify-between gap-3 border-t border-inherit p-4 sm:flex-row sm:items-center sm:p-5">
                  <p className={`text-xs ${mutedText}`}>
                    {lang.entered}: {enteredCount}/{sectionStudents.length}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleSaveDraft}
                      disabled={saving}
                      className={buttonSecondary}
                    >
                      <Check size={16} />
                      {lang.save}
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={saving || !online}
                      className={buttonPrimary}
                    >
                      <Send size={16} />
                      {lang.submit}
                    </button>
                  </div>
                </div>
              )}

              {/* OWNER / MANAGER CONTROLS */}
              {mode === "entry" && (isManager || isOwner) && (
                <div className="flex flex-col justify-between gap-3 border-t border-inherit p-4 sm:flex-row sm:items-center sm:p-5">
                  <p className={`text-xs ${mutedText}`}>
                    {selectedExam.exam_name} · {selectedClass.class_name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(isManager || isOwner) &&
                      sectionStatus === "submitted" && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectNote("");
                              setRejectOpen(true);
                            }}
                            disabled={saving || !online}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                          >
                            <XCircle size={16} />
                            {lang.reject}
                          </button>
                          <button
                            type="button"
                            onClick={() => runTransition("approve")}
                            disabled={saving || !online}
                            className={buttonPrimary}
                          >
                            <ShieldCheck size={16} />
                            {lang.approve}
                          </button>
                        </>
                      )}
                    {isOwner && sectionStatus === "approved" && (
                      <button
                        type="button"
                        onClick={() => runTransition("publish")}
                        disabled={saving || !online}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 size={16} />
                        {lang.publish}
                      </button>
                    )}
                    {isOwner && sectionStatus === "published" && (
                      <button
                        type="button"
                        onClick={() => runTransition("lock")}
                        disabled={saving || !online}
                        className={buttonSecondary}
                      >
                        <Lock size={16} />
                        {lang.lock}
                      </button>
                    )}
                    {(isManager || isOwner) &&
                      (sectionStatus === "approved" || sectionStatus === "published") && (
                        <button
                          type="button"
                          onClick={() =>
                            runTransition(
                              sectionStatus === "approved" ? "openApproved" : "openPublished"
                            )
                          }
                          disabled={saving || !online}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-600 transition hover:bg-amber-500/20 disabled:opacity-50"
                        >
                          <RefreshCw size={16} />
                          Open to Update
                        </button>
                      )}
                    {isOwner && sectionStatus === "locked" && (
                      <button
                        type="button"
                        onClick={() => runTransition("unlock")}
                        disabled={saving || !online}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-600 transition hover:bg-amber-500/20 disabled:opacity-50"
                      >
                        <Lock size={16} />
                        Unlock 
                      </button>
                    )}
                    {sectionStatus === "locked" && !isOwner && (
                      <span className="inline-flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-500">
                        <Lock size={16} />
                        {lang.locked}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ASSESSMENT FILLED POPUP MODAL PREVIEW */}
      {activePreviewModalItem && selectedClass && (
        <StudentAssessmentPreviewModal
          matrixItem={activePreviewModalItem}
          semester={gradeReportSemester}
          components={assessmentComponents}
          totalAssessmentMax={totalAssessmentMax || selectedExam?.max_marks || 100}
          classNameLabel={selectedClass.class_name}
          darkMode={isDark}
          lang={lang}
          onClose={() => setPreviewModalStudentId(null)}
        />
      )}

      {/* VIEW SEMESTER REPORT MODAL */}
      {reportStudent && selectedClass && (
        <StudentSemesterReportModal
          schoolId={schoolId}
          schoolInfo={schoolInfo}
          calendarSystem={calendarSystem}
          gradeReportSettings={gradeReportSettings}
          classInfo={selectedClass}
          student={reportStudent}
          semester={Number(gradeReportSemester || 1)}
          gradeSubjects={gradeSubjectsForClass}
          components={assessmentComponents}
          scores={assessmentScores}
          gradeScale={gradeScaleRows}
          academicYear={schoolAcademicYear}
          darkMode={isDark}
          lang={lang}
          onClose={() => setReportStudent(null)}
        />
      )}

      {/* REJECT MODAL */}
      {mode === "entry" && rejectOpen && (
        <div className="fixed top-0 right-0 bottom-0 left-0 md:left-64 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className={`${cardClass} w-full max-w-md space-y-4 p-6`}>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-bold">
                <XCircle className="text-rose-500" size={18} /> {lang.rejectTitle}
              </h3>
              <button onClick={() => setRejectOpen(false)} className={mutedText}>
                <X size={20} />
              </button>
            </div>
            <p className={`text-xs ${mutedText}`}>
              {selectedExam?.exam_name} · {selectedClass?.class_name}
            </p>
            <div>
              <label
                className={`mb-1 block text-[11px] font-semibold uppercase ${mutedText}`}
              >
                {lang.rejectReason}
              </label>
              <textarea
                rows={4}
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                className={`${inputClass} w-full rounded-xl px-3 py-2 text-sm outline-none`}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectOpen(false)}
                className={buttonSecondary}
              >
                {lang.cancel}
              </button>
              <button
                onClick={confirmReject}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                {lang.reject}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
}

export function Exams() {
  const { darkMode, language, currentUser } = useApp();
  const schoolId = currentUser?.schoolId || "";
  const user = currentUser ? { id: currentUser.id } : null;
  const t = { ...translations.en, ...(translations[language] || {}) };
  const caT = continuousAssessmentTranslations[language] || continuousAssessmentTranslations.en;

  const roleName = String(currentUser?.role || "").toLowerCase().trim();
  const isSuperAdmin = Boolean(currentUser?.isSuperAdmin);
  const isOwner = roleName === "owner" || roleName === "school_owner" || roleName === "school owner";
  const isManager = roleName === "manager" && !isSuperAdmin;
  const isTeacher = roleName === "teacher" && !isSuperAdmin;
  const canManageExams = isSuperAdmin || isOwner || isManager;
  const canAccessExams = canManageExams || isTeacher;
  const branchId = currentUser?.branchId || null;
  const [calendarType, setCalendarType] = useState<CalendarType>(() => getSchoolCalendarType(null, null));
  const [schoolAcademicYear, setSchoolAcademicYear] = useState("");

  // Assessment Setup Modal & Setup Tab (Owner / Manager)
  const [assessmentClassIds, setAssessmentClassIds] = useState<string[]>([]);
  const [assessmentStructures, setAssessmentStructures] = useState<any[]>([]);
  const [assessmentComponents, setAssessmentComponents] = useState<any[]>([]);
  

  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [assessmentSaving, setAssessmentSaving] = useState(false);
  const [assessmentModalOpen, setAssessmentModalOpen] = useState(false);
  const [editingAssessmentId, setEditingAssessmentId] = useState<string | null>(null);
  const [assessmentViewOnly, setAssessmentViewOnly] = useState(false);
  const [assessmentStructureName, setAssessmentStructureName] = useState("Default Assessment");
  const [examAssessmentOptions, setExamAssessmentOptions] = useState<any[]>([]);
  const [examAssessmentLoading, setExamAssessmentLoading] = useState(false);

  // Continuous Assessment workflow
  const [caRows, setCaRows] = useState<any[]>([]);
  const [caStructures, setCaStructures] = useState<any[]>([]);
  const [caComponents, setCaComponents] = useState<any[]>([]);
  const [caStudents, setCaStudents] = useState<any[]>([]);
  const [caAssignments, setCaAssignments] = useState<any[]>([]);
  const [caLoading, setCaLoading] = useState(false);
  const [caSaving, setCaSaving] = useState(false);
  const [caEditingId, setCaEditingId] = useState<string | null>(null);
  const [caStructureId, setCaStructureId] = useState("");
  const [caComponentId, setCaComponentId] = useState("");
  const [caClassId, setCaClassId] = useState("");
  const [caGrade, setCaGrade] = useState("");
  const [caScoreMeta, setCaScoreMeta] = useState<Record<string, { attendance: string; remarks: string }>>({});
  const [caFormReadOnly, setCaFormReadOnly] = useState(false);
  const [caSemesterFilter, setCaSemesterFilter] = useState("all");
  const [caBranchFilter, setCaBranchFilter] = useState("all");
  const [caGradeFilter, setCaGradeFilter] = useState("all");
  const [caSelectedSectionId, setCaSelectedSectionId] = useState("");
  const [caAssessmentFilter, setCaAssessmentFilter] = useState("");
  const [caFiltersApplied, setCaFiltersApplied] = useState(false);
  const [caSearchTerm, setCaSearchTerm] = useState("");
  const [caSortOrder, setCaSortOrder] = useState("name-asc");
  const [caInlineMarks, setCaInlineMarks] = useState<Record<string, string>>({});
  const [caSubjectId, setCaSubjectId] = useState("");
  const [caSemester, setCaSemester] = useState("1");
  const [caName, setCaName] = useState("");
  const [caDate, setCaDate] = useState("");
  const [caMaxMarks, setCaMaxMarks] = useState("10");
  const [caScores, setCaScores] = useState<Record<string, string>>({});
  const [caReviewNote, setCaReviewNote] = useState("");
  const [caSelectedIds, setCaSelectedIds] = useState<string[]>([]);
  const [caFormOpen, setCaFormOpen] = useState(false);
  const [caPreview, setCaPreview] = useState<any>(null);
  const [caPreviewStudents, setCaPreviewStudents] = useState<any[]>([]);
  const [caPreviewLoading, setCaPreviewLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [setupError, setSetupError] = useState("");
  const [exams, setExams] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [teacherSubjects, setTeacherSubjects] = useState<any[]>([]);
  const [papers, setPapers] = useState<any[]>([]);
  const [invigilators, setInvigilators] = useState<any[]>([]);

  const [tab, setTab] = useState<string>(isTeacher ? "created" : "exams");
  const [entrySubTab, setEntrySubTab] = useState<"formal" | "continuous">("formal");
  const [savingAll, setSavingAll] = useState(false);

  // Manager filters
  const [searchTerm, setSearchTerm] = useState("");
  const [fYear, setFYear] = useState("all");
  const [fTerm, setFTerm] = useState("all");
  const [fGrade, setFGrade] = useState("all");
  const [fSubject, setFSubject] = useState("all");
  const [fTeacher, setFTeacher] = useState("all");

  // Exam modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<any | null>(null);
  const [form, setForm] = useState<any>(EMPTY_FORM);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [groupSplittingEnabled, setGroupSplittingEnabled] = useState(false);
  const [sectionEnrollments, setSectionEnrollments] = useState<Record<string, number>>({});
  const [sectionGroups, setSectionGroups] = useState<Record<string, { group_number: number; student_count: number; room: string }[]>>({});
  const [groupLoading, setGroupLoading] = useState(false);
  const [groupPreviewExam, setGroupPreviewExam] = useState<any | null>(null);
  const [groupPreviewData, setGroupPreviewData] = useState<any[]>([]);
  const [groupPreviewLoading, setGroupPreviewLoading] = useState(false);

  // Reject modal
  const [rejectTarget, setRejectTarget] = useState<{ paper: any; exam: any } | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Alert / Status modal
  const [alertModal, setAlertModal] = useState<{
    type: "success" | "error";
    title: string;
    text: string;
  } | null>(null);

  // Invigilator tab
  const [invExamId, setInvExamId] = useState("");
  const [invDraft, setInvDraft] = useState<Record<string, { teacher_id: string; room: string }>>({});

  // Deadlines tab
  const [deadlineDraft, setDeadlineDraft] = useState<Record<string, string>>({});

  // Teacher upload
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const flash = (type: "success" | "error", text: string) => {
    setAlertModal({
      type,
      title: type === "success" ? (language === "so" ? "Guul" : language === "am" ? "ስኬት" : "Success") : (language === "so" ? "Khalad" : language === "am" ? "ስህተት" : "Error"),
      text,
    });
  };

  const makeId = () => {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = Math.floor(Math.random() * 16);
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
  };

  const queueExamMutation = async (
    entity: string,
    recordId: string,
    operation: "create" | "update" | "delete",
    payload: Record<string, any>,
    itemSchoolId = schoolId || ""
  ) => {
    if (!itemSchoolId) throw new Error("School ID is required for offline sync.");
    await addToSyncQueue({
      entity, recordId, operation, payload,
      schoolId: itemSchoolId,
      branchId: payload.school_branch_id ?? payload.branch_id ?? branchId,
      status: "pending", attempts: 0, error: null,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    });
  };

  const isNetworkOnline = () => typeof navigator === "undefined" || navigator.onLine;

  /* ---------------- loading ---------------- */
  useEffect(() => {
    if (!canAccessExams) {
      setLoading(false);
      return;
    }
    initializeOfflineSync();
    load();
  }, [schoolId, branchId, roleName, canAccessExams]);

  const load = async () => {
    setLoading(true);
    setSetupError("");
    const cacheKey = schoolId || "";

    if (!schoolId) {
      flash("error", "Your account is not linked to a school.");
      setLoading(false);
      return;
    }

    if (isManager && !branchId) {
      flash("error", "Manager account has no assigned school branch.");
      setLoading(false);
      return;
    }

    try {
      let resolvedCalendarType = getSchoolCalendarType(null, null);

      try {
        const { data: settingsRow, error: settingsError } = await supabase
          .from("school_settings")
          .select("calendar_system, calendar_type, academic_year")
          .eq("school_id", schoolId)
          .maybeSingle();

        if (settingsError) throw settingsError;

        if (settingsRow) {
          resolvedCalendarType = getSchoolCalendarType(settingsRow as SchoolCalendarSettings, null);
          const configuredAcademicYear = String(settingsRow.academic_year || "").trim();
          setSchoolAcademicYear(configuredAcademicYear);

          try {
            if (configuredAcademicYear) localStorage.setItem(academicYearCacheKey(schoolId), configuredAcademicYear);
            else localStorage.removeItem(academicYearCacheKey(schoolId));
            localStorage.setItem(calendarCacheKey(schoolId), resolvedCalendarType);
            localStorage.setItem("school_calendar_type", resolvedCalendarType);
            localStorage.setItem("calendar_type", resolvedCalendarType);
          } catch { /* optional cache */ }
        } else {
          const cachedCalendar = localStorage.getItem(calendarCacheKey(schoolId));
          const cachedAcademicYear = localStorage.getItem(academicYearCacheKey(schoolId)) || "";
          if (cachedCalendar === "ethiopian" || cachedCalendar === "gregorian") resolvedCalendarType = cachedCalendar;
          setSchoolAcademicYear(cachedAcademicYear);
        }
      } catch {
        try {
          const cachedCalendar = localStorage.getItem(calendarCacheKey(schoolId));
          const cachedAcademicYear = localStorage.getItem(academicYearCacheKey(schoolId)) || "";
          if (cachedCalendar === "ethiopian" || cachedCalendar === "gregorian") resolvedCalendarType = cachedCalendar;
          setSchoolAcademicYear(cachedAcademicYear);
        } catch { /* use Ethiopian default */ }
      }
      setCalendarType(resolvedCalendarType);

      let examQ = supabase.from("exams").select("*").order("exam_date", { ascending: false });
      let clsQ = supabase.from("classes").select("id, school_id, class_name, grade, section, school_branch_id");
      let subQ = supabase.from("subjects").select("id, subject_name, school_branch_id");
      let tchQ = supabase.from("teachers").select("id, school_id, user_id, first_name, last_name, school_branch_id");

      examQ = examQ.eq("school_id", schoolId);
      clsQ = clsQ.eq("school_id", schoolId);
      subQ = subQ.eq("school_id", schoolId);
      tchQ = tchQ.eq("school_id", schoolId);

      if (isManager) {
        if (!branchId) throw new Error("Manager account has no assigned school branch.");
        examQ = examQ.eq("school_branch_id", branchId);
        clsQ = clsQ.eq("school_branch_id", branchId);
        tchQ = tchQ.eq("school_branch_id", branchId);
        subQ = subQ.or(`school_branch_id.eq.${branchId},school_branch_id.is.null`);
      }

      const [eRes, cRes, sRes, tRes] = await Promise.all([examQ, clsQ, subQ, tchQ]);
      if (eRes.error) throw eRes.error;
      if (cRes.error) throw cRes.error;
      if (sRes.error) throw sRes.error;
      if (tRes.error) throw tRes.error;

      const examRows = eRes.data || [];
      const classRows = cRes.data || [];
      const subjectRows = sRes.data || [];
      const teacherRows = tRes.data || [];
      const classIds = classRows.map((x: any) => x.id);

      let teacherSubjectRows: any[] = [];
      if (classIds.length > 0) {
        const tsRes = await supabase
          .from("teacher_assignments")
          .select("teacher_id, subject_id, class_id, academic_year, school_branch_id")
          .eq("school_id", schoolId)
          .in("class_id", classIds);
        if (tsRes.error) throw tsRes.error;
        teacherSubjectRows = tsRes.data || [];
      }

      const ids = examRows.map((x: any) => x.id);
      let paperRows: any[] = [];
      let invigilatorRows: any[] = [];
      if (ids.length > 0) {
        const [pRes, iRes] = await Promise.all([
          supabase.from("exam_papers").select("*").in("exam_id", ids).order("submitted_at", { ascending: false }),
          supabase.from("exam_invigilators").select("*").in("exam_id", ids),
        ]);
        if (pRes.error || iRes.error) setSetupError(t.setupNeeded);
        paperRows = pRes.data || [];
        invigilatorRows = iRes.data || [];
      }

      const now = new Date().toISOString();
      const classByIdForCache = Object.fromEntries(classRows.map((x: any) => [x.id, x]));
      const cachedTeacherSubjects = teacherSubjectRows.map((x: any) => ({
        ...x,
        id: `${x.teacher_id}::${x.subject_id}::${x.class_id}`,
        school_id: schoolId,
        school_branch_id: x.school_branch_id || classByIdForCache[x.class_id]?.school_branch_id || null,
        cached_at: now,
      }));

      await db.transaction(
        "rw",
        [db.exams, db.examPapers, db.examInvigilators, db.classes, db.teachers, db.subjects, db.teacherSubjectAssignments],
        async () => {
          await db.exams.bulkPut(examRows.map((x: any) => ({ ...x, cached_at: now })));
          await db.examPapers.bulkPut(paperRows.map((x: any) => ({ ...x, cached_at: now })));
          await db.examInvigilators.bulkPut(invigilatorRows.map((x: any) => ({ ...x, cached_at: now })));
          await db.classes.bulkPut(classRows.map((x: any) => ({ ...x, branch_id: x.school_branch_id || null, data: x, cached_at: now })));
          await db.teachers.bulkPut(teacherRows.map((x: any) => ({ ...x, branch_id: x.school_branch_id || null, data: x, cached_at: now, updated_at: now })));
          await db.subjects.bulkPut(subjectRows.map((x: any) => ({ ...x, cached_at: now })));
          await db.teacherSubjectAssignments.bulkPut(cachedTeacherSubjects);
        }
      );

      setExams(examRows);
      setClasses(classRows);
      setSubjects(subjectRows);
      setTeachers(teacherRows);
      setTeacherSubjects(teacherSubjectRows);
      setPapers(paperRows);
      setInvigilators(invigilatorRows);
    } catch (err: any) {
      console.warn("Online exam load unavailable; using local cache:", err);
      try {
        const [cachedExams, cachedPapers, cachedInvigilators, cachedClasses, cachedTeachers, cachedSubjects, cachedTeacherSubjects] = await Promise.all([
          db.exams.where("school_id").equals(cacheKey).toArray(),
          db.examPapers.toArray(),
          db.examInvigilators.toArray(),
          db.classes.where("school_id").equals(cacheKey).toArray(),
          db.teachers.where("school_id").equals(cacheKey).toArray(),
          db.subjects.where("school_id").equals(cacheKey).toArray(),
          db.teacherSubjectAssignments.where("school_id").equals(cacheKey).toArray(),
        ]);

        const visibleExams = isManager ? cachedExams.filter((x: any) => x.school_branch_id === branchId) : cachedExams;
        const visibleIds = new Set(visibleExams.map((x: any) => x.id));
        setExams(visibleExams);
        setPapers(cachedPapers.filter((x: any) => visibleIds.has(x.exam_id)));
        setInvigilators(cachedInvigilators.filter((x: any) => visibleIds.has(x.exam_id)));

        const visibleClasses = isManager ? cachedClasses.filter((x: any) => (x.school_branch_id || x.branch_id) === branchId) : cachedClasses;
        const visibleClassIds = new Set(visibleClasses.map((x: any) => x.id));
        const visibleSubjects = isManager
          ? cachedSubjects.filter((x: any) => !x.school_branch_id || x.school_branch_id === branchId)
          : cachedSubjects;

        setClasses(visibleClasses.map((x: any) => x.data || x));
        setTeachers(isManager ? cachedTeachers.filter((x: any) => (x.school_branch_id || x.branch_id) === branchId).map((x: any) => x.data || x) : cachedTeachers.map((x: any) => x.data || x));
        setSubjects(visibleSubjects);
        setTeacherSubjects(
          cachedTeacherSubjects
            .filter((x: any) => visibleClassIds.has(x.class_id))
            .map(({ id, school_id: _schoolId, school_branch_id: _branch, cached_at: _cached, ...x }: any) => x)
        );

        if (!visibleExams.length && err?.message) {
          flash("error", `Offline cache is empty. ${err.message}`);
        }
      } catch (cacheError: any) {
        flash("error", cacheError?.message || err?.message || "Could not load exams.");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- lookups ---------------- */
  const myTeacher = useMemo(() => teachers.find((x) => x.user_id === user?.id) || null, [teachers, user]);
  const teacherById = useMemo(() => Object.fromEntries(teachers.map((x) => [x.id, x])), [teachers]);
  const subjectById = useMemo(() => Object.fromEntries(subjects.map((x) => [x.id, x])), [subjects]);
  const examById = useMemo(() => Object.fromEntries(exams.map((x) => [x.id, x])), [exams]);
  const classById = useMemo(() => Object.fromEntries(classes.map((x) => [x.id, x])), [classes]);

  const papersByExam = useMemo(() => {
    const m: Record<string, any[]> = {};
    papers.forEach((p) => {
      if (!m[p.exam_id]) m[p.exam_id] = [];
      m[p.exam_id].push(p);
    });
    return m;
  }, [papers]);
  const latestPaper = (examId: string) => (papersByExam[examId] || [])[0];

  const invigilatorsByExam = useMemo(() => {
    const m: Record<string, any[]> = {};
    invigilators.forEach((i) => {
      if (!m[i.exam_id]) m[i.exam_id] = [];
      m[i.exam_id].push(i);
    });
    return m;
  }, [invigilators]);

  const subjectLabel = (e: any) => subjectById[e.subject_id]?.subject_name || e.subject || "—";
  const subjectTeacherLabel = (e: any) => (teacherById[e.teacher_id] ? personName(teacherById[e.teacher_id]) : e.teacher || "—");

  const sectionsOf = (e: any) => {
    if (e.assessment_structure_id && e.grade) {
      const selectedGrades = String(e.grade)
        .split(",")
        .map((grade: string) => grade.trim())
        .filter(Boolean);

      return classes.filter((c: any) =>
        selectedGrades.includes(String(c.grade || "").trim()) &&
        (!e.school_branch_id ||
          String(c.school_branch_id || c.branch_id || "") === String(e.school_branch_id))
      );
    }

    if (e.class_id) return classes.filter((c: any) => c.id === e.class_id);
    return classes.filter((c: any) =>
      String(c.grade || "").trim() === String(e.grade || "").trim() &&
      (!e.school_branch_id ||
        String(c.school_branch_id || c.branch_id || "") === String(e.school_branch_id))
    );
  };

  const gradesList = useMemo(() => Array.from(new Set(classes.map((c) => c.grade).filter(Boolean))).sort() as string[], [classes]);
  const yearsList = useMemo(() => Array.from(new Set(exams.map((e) => e.academic_year).filter(Boolean))).sort().reverse() as string[], [exams]);
  const termsList = useMemo(() => Array.from(new Set(exams.map((e) => e.term).filter(Boolean))).sort() as string[], [exams]);

  const deadlinePassed = (e: any) => !!e.paper_deadline && new Date(e.paper_deadline).getTime() < Date.now();

  /* ---------------- manager: filtered exams ---------------- */
  const filteredExams = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return exams.filter((e) => {
      const hay = `${e.exam_name || ""} ${subjectLabel(e)} ${subjectTeacherLabel(e)}`.toLowerCase();
      const examGrades = String(e.grade || "").split(",").map((grade: string) => grade.trim());
      return (
        (!q || hay.includes(q)) &&
        (fYear === "all" || e.academic_year === fYear) &&
        (fTerm === "all" || e.term === fTerm) &&
        (fGrade === "all" || examGrades.includes(fGrade)) &&
        (fSubject === "all" || e.subject_id === fSubject) &&
        (fTeacher === "all" || e.teacher_id === fTeacher)
      );
    });
  }, [exams, searchTerm, fYear, fTerm, fGrade, fSubject, fTeacher, subjects, teachers]);

  const stats = useMemo(() => {
    const upcoming = exams.filter((e) => examStatusOf(e) === "upcoming").length;
    const pendingPapers = exams.filter((e) => latestPaper(e.id)?.status === "pending").length;
    let uncovered = 0;
    exams.forEach((e) => {
      if (examStatusOf(e) === "completed") return;
      const covered = new Set((invigilatorsByExam[e.id] || []).map((i) => i.class_id));
      uncovered += sectionsOf(e).filter((c) => !covered.has(c.id)).length;
    });
    return { total: exams.length, upcoming, pendingPapers, uncovered };
  }, [exams, papers, invigilators, classes]);

  useEffect(() => {
    if (!modalOpen || !schoolId || !schoolAcademicYear) {
      return;
    }
    let cancelled = false;

    const loadExamAssessmentOptions = async () => {
      setExamAssessmentLoading(true);
      try {
        const dbCalendarType =
          calendarType?.toLowerCase() === "ethiopian"
            ? "ETH"
            : calendarType?.toLowerCase() === "gregorian"
              ? "GRE"
              : calendarType;

        const { data: structures, error } = await supabase
          .from("assessment_structures")
          .select(
            "id, structure_name, class_id, version, academic_year, calendar_type, status, school_id"
          )
          .eq("school_id", schoolId)
          .eq("academic_year", schoolAcademicYear)
          .eq("calendar_type", dbCalendarType)
          .eq("status", "active")
          .order("version", { ascending: false });

        if (error) throw error;

        const ids = (structures || []).map((x: any) => x.id);
        let links: any[] = [];
        if (ids.length > 0) {
          const { data, error: linkError } = await supabase
            .from("assessment_structure_classes")
            .select("structure_id, class_id")
            .in("structure_id", ids);
          if (linkError) throw linkError;
          links = data || [];
        }

        const rows = (structures || [])
          .map((x: any) => ({
            ...x,
            class_ids: links
              .filter((l: any) => l.structure_id === x.id)
              .map((l: any) => l.class_id),
          }))
          .filter((x: any) => x.class_ids.length > 0);

        if (!cancelled) {
          setExamAssessmentOptions(rows);
        }
      } catch (error: any) {
        if (!cancelled) {
          setExamAssessmentOptions([]);
          flash("error", error?.message || "Could not load active assessment structures.");
        }
      } finally {
        if (!cancelled) {
          setExamAssessmentLoading(false);
        }
      }
    };

    loadExamAssessmentOptions();
    return () => { cancelled = true; };
  }, [modalOpen, schoolId, schoolAcademicYear, calendarType]);

  const selectedExamAssessment = examAssessmentOptions.find((x: any) => x.id === form.assessment_structure_id);
  const examAssessmentClasses = classes.filter((c: any) =>
    selectedExamAssessment?.class_ids?.includes(c.id) && (!isManager || c.school_branch_id === branchId)
  );

  useEffect(() => {
    if (!modalOpen || !groupSplittingEnabled || !examAssessmentClasses.length || !form.academic_year) return;
    let cancelled = false;
    const loadGroupSetup = async () => {
      setGroupLoading(true);
      try {
        const ids = examAssessmentClasses.map((c: any) => c.id);
        const { data: enrollments, error: enrollmentError } = await supabase
          .from("student_classes")
          .select("student_id,class_id,status")
          .in("class_id", ids)
          .eq("academic_year", form.academic_year);
        if (enrollmentError) throw enrollmentError;
        const counts: Record<string, number> = {};
        ids.forEach((id) => { counts[id] = 0; });
        (enrollments || []).filter((r: any) => !r.status || String(r.status).toLowerCase() === "active").forEach((r: any) => {
          counts[r.class_id] = (counts[r.class_id] || 0) + 1;
        });
        const { data: saved, error: savedError } = editingExam
          ? await supabase.from("exam_student_groups").select("class_id,group_number,student_count,room").eq("exam_id", editingExam.id)
          : { data: [], error: null };
        if (savedError) throw savedError;
        if (cancelled) return;
        setSectionEnrollments(counts);
        const next: typeof sectionGroups = {};
        ids.forEach((classId) => {
          const existing = (saved || []).filter((r: any) => r.class_id === classId).sort((a: any, b: any) => a.group_number - b.group_number);
          if (existing.length) next[classId] = existing.map((r: any) => ({ group_number: r.group_number, student_count: Number(r.student_count), room: r.room || "" }));
          else {
            const n = counts[classId] || 0;
            next[classId] = n ? [{ group_number: 1, student_count: n, room: "" }] : [];
          }
        });
        setSectionGroups(next);
      } catch (err: any) {
        if (!cancelled) flash("error", err?.message || "Could not load section enrollment/group data.");
      } finally { if (!cancelled) setGroupLoading(false); }
    };
    loadGroupSetup();
    return () => { cancelled = true; };
  }, [modalOpen, groupSplittingEnabled, form.assessment_structure_id, form.academic_year, editingExam?.id]);

  const groupValidationErrors = useMemo(() => {
    const errors: string[] = [];
    examAssessmentClasses.forEach((cls: any) => {
      const groups = sectionGroups[cls.id] || [];
      const expected = sectionEnrollments[cls.id] || 0;
      const total = groups.reduce((sum, g) => sum + Number(g.student_count || 0), 0);
      if (groups.length === 0 && expected > 0) errors.push(`${cls.class_name || cls.grade}: create groups`);
      if (total !== expected) errors.push(`${cls.class_name || cls.grade}: ${total}/${expected} students assigned`);
      if (groups.some(g => !Number.isInteger(Number(g.student_count)) || Number(g.student_count) < 0)) errors.push(`${cls.class_name || cls.grade}: invalid group size`);
      const rooms = groups.map(g => g.room.trim().toLowerCase()).filter(Boolean);
      if (new Set(rooms).size !== rooms.length) errors.push(`${cls.class_name || cls.grade}: duplicate rooms`);
      if (groups.some(g => !g.room.trim())) errors.push(`${cls.class_name || cls.grade}: assign a room to every group`);
    });
    return errors;
  }, [examAssessmentClasses, sectionGroups, sectionEnrollments]);

  /* ---------------- exam create / edit ---------------- */
  const openCreate = () => {
    setEditingExam(null);
    setSelectedSubjectIds([]);
    setGroupSplittingEnabled(false);
    setSectionGroups({});
    setSectionEnrollments({});
    setForm({
      ...EMPTY_FORM,
      academic_year: schoolAcademicYear || "",
      grade: "",
      subject_id: "",
      teacher_id: "",
    });
    setModalOpen(true);
  };

  const openEdit = (e: any) => {
    setEditingExam(e);
    setSelectedSubjectIds(e.subject_id ? [String(e.subject_id)] : []);
    setGroupSplittingEnabled(Boolean(e.student_group_splitting_enabled));
    setSectionGroups({});
    setSectionEnrollments({});
    setForm({
      exam_name: e.exam_name || "", exam_type: e.exam_type || "Mid-Term", academic_year: e.academic_year || "",
      term: e.term || "Term 1", grade: e.grade || "", assessment_structure_id: e.assessment_structure_id || "",
      assessment_semester: e.assessment_semester ? String(e.assessment_semester) : "",
      class_id: e.class_id || "", subject_id: e.subject_id || "", teacher_id: e.teacher_id || "",
      exam_date: e.exam_date || "", start_time: (e.start_time || "").slice(0, 5), end_time: (e.end_time || "").slice(0, 5),
      room: e.room || "", max_marks: e.max_marks ?? 100, passing_marks: e.passing_marks ?? 50,
      instructions: e.instructions || "", paper_deadline: toLocalInput(e.paper_deadline),
    });
    setModalOpen(true);
  };

  const formSubjects = useMemo(() => {
    if (!form.assessment_structure_id) return subjects;

    const matchingClassIds = new Set(
      examAssessmentClasses.map((cls: any) => String(cls.id || "").trim())
    );

    const assignedSubjectIds = new Set(
      teacherSubjects
        .filter((assignment: any) => matchingClassIds.has(String(assignment.class_id || "").trim()))
        .map((assignment: any) => String(assignment.subject_id || "").trim())
    );

    if (assignedSubjectIds.size === 0) return subjects;

    const filtered = subjects.filter((sub: any) =>
      assignedSubjectIds.has(String(sub.id || "").trim()) ||
      String(sub.id || "").trim() === String(form.subject_id || "").trim()
    );
    return filtered.length > 0 ? filtered : subjects;
  }, [form.assessment_structure_id, form.subject_id, subjects, examAssessmentClasses, teacherSubjects]);

  const formTeachers = useMemo(() => {
    const subjectId = String(form.subject_id || "").trim();
    const academicYear = String(form.academic_year || "").trim();

    if (!subjectId && !form.assessment_structure_id) {
      return teachers;
    }

    const matchingAssignments = teacherSubjects.filter((assignment: any) => {
      const assignmentClassId = String(assignment.class_id || "").trim();
      const cls =
        classById[assignmentClassId] ||
        classes.find((item: any) => String(item.id || "").trim() === assignmentClassId);

      if (!cls) return false;

      const assessmentClassIds = new Set(examAssessmentClasses.map((item: any) => String(item.id || "").trim()));
      const sameAssessment = !form.assessment_structure_id || assessmentClassIds.has(assignmentClassId);
      const sameSubject = !subjectId || String(assignment.subject_id || "").trim() === subjectId;
      const assignmentYear = String(assignment.academic_year || "").trim();
      const sameAcademicYear = !academicYear || !assignmentYear || assignmentYear === academicYear;
      const sameBranch =
        !isManager ||
        String(assignment.school_branch_id || cls.school_branch_id || cls.branch_id || "").trim() ===
          String(branchId || "").trim();

      return sameAssessment && sameSubject && sameAcademicYear && sameBranch;
    });

    const assignedTeacherIds = new Set(
      matchingAssignments.map((assignment: any) => String(assignment.teacher_id || "").trim())
    );

    const filteredTeachers = teachers.filter(
      (teacher: any) =>
        assignedTeacherIds.has(String(teacher.id || "").trim()) ||
        String(teacher.id || "").trim() === String(form.teacher_id || "").trim()
    );

    if (filteredTeachers.length === 0) {
      return isManager
        ? teachers.filter(
            (teacher: any) =>
              String(teacher.school_branch_id || teacher.branch_id || "").trim() === String(branchId || "").trim()
          )
        : teachers;
    }

    return filteredTeachers;
  }, [
    form.subject_id,
    form.grade,
    form.assessment_structure_id,
    form.academic_year,
    form.teacher_id,
    teachers,
    teacherSubjects,
    classes,
    classById,
    examAssessmentClasses,
    isManager,
    branchId,
  ]);

  const handleSaveAllInvigilators = async () => {
    if (!invExam) return;
    setSavingAll(true);
    try {
      for (const cls of invSections) {
        const d = invDraft[cls.id] || {
          teacher_id: "",
          room: invExam.room || cls.room || "",
        };
        const existing = invigilators.find(
          (iv) => iv.exam_id === invExam.id && iv.class_id === cls.id
        );

        if (!d.teacher_id) {
          if (existing) {
            const { error } = await supabase
              .from("exam_invigilators")
              .delete()
              .eq("id", existing.id);
            if (error) throw error;
            setInvigilators((prev) => prev.filter((x) => x.id !== existing.id));
          }
          continue;
        }

        if (busyFor(d.teacher_id, invExam, cls.id)) {
          flash("error", `${t.busyWarn} (${personName(
            teachers.find((x) => x.id === d.teacher_id) || {}
          )} — ${cls.class_name})`);
        }

        const payload = {
          exam_id: invExam.id,
          class_id: cls.id,
          teacher_id: d.teacher_id,
          room: d.room || null,
          assigned_by: user?.id || null,
        };

        if (existing) {
          const { data, error } = await supabase
            .from("exam_invigilators")
            .update(payload)
            .eq("id", existing.id)
            .select()
            .single();
          if (error) throw error;
          setInvigilators((prev) =>
            prev.map((x) => (x.id === existing.id ? data : x))
          );
        } else {
          const { data, error } = await supabase
            .from("exam_invigilators")
            .insert([payload])
            .select()
            .single();
          if (error) throw error;
          setInvigilators((prev) => [...prev, data]);
        }
      }

      flash("success", t.savedAll || "All invigilators saved successfully");
    } catch (err: any) {
      flash("error", err?.message || t.errorSaving);
    } finally {
      setSavingAll(false);
    }
  };

  const handleSaveExam = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (form.start_time && form.end_time && toMin(form.end_time)! <= toMin(form.start_time)!) {
      flash("error", "End time must be after start time.");
      return;
    }
    if (Number(form.passing_marks) > Number(form.max_marks)) {
      flash("error", "Passing marks cannot exceed max marks.");
      return;
    }
    if (!form.assessment_structure_id || !form.class_id || !form.assessment_semester) {
      flash("error", "Select an active Assessment Structure and a semester before creating the exam.");
      return;
    }
    const subjectIdsToSave = editingExam
      ? [String(form.subject_id || "").trim()].filter(Boolean)
      : selectedSubjectIds.map((id) => String(id || "").trim()).filter(Boolean);
    if (subjectIdsToSave.length === 0) {
      flash("error", "Select at least one subject.");
      return;
    }
    if (groupSplittingEnabled && (groupLoading || groupValidationErrors.length)) {
      flash("error", groupLoading ? "Wait for section enrollment counts to finish loading." : groupValidationErrors.join("; "));
      return;
    }
    setSaving(true);
    try {
      const minutes =
        form.start_time && form.end_time ? toMin(form.end_time)! - toMin(form.start_time)! : null;
      const payload: any = {
        school_id: schoolId || editingExam?.school_id || null,
        school_branch_id: isManager ? branchId : (editingExam?.school_branch_id || null),
        exam_name: form.exam_name,
        exam_type: form.exam_type,
        academic_year: form.academic_year || null,
        term: form.term,
        assessment_structure_id: form.assessment_structure_id,
        assessment_semester: Number(form.assessment_semester),
        class_id: form.class_id,
        class_name: classes.find((c: any) => c.id === form.class_id)?.class_name || null,
        grade: form.grade || null,
        subject_id: form.subject_id || null,
        subject: subjectById[form.subject_id]?.subject_name || null,
        teacher_id: form.teacher_id || null,
        teacher: teacherById[form.teacher_id] ? personName(teacherById[form.teacher_id]) : null,
        exam_date: form.exam_date || null,
        start_time: form.start_time || null,
        end_time: form.end_time || null,
        duration_minutes: minutes,
        duration: minutes ? `${minutes} min` : null,
        room: form.room || null,
        max_marks: Number(form.max_marks),
        passing_marks: Number(form.passing_marks),
        instructions: form.instructions || null,
        paper_deadline: fromLocalInput(form.paper_deadline),
        status: examStatusOf({ exam_date: form.exam_date }),
        updated_by: user?.id || null,
        student_group_splitting_enabled: groupSplittingEnabled,
      };

      if (isManager && !branchId) throw new Error("Manager branch is missing.");
      let savedExamIds: string[] = editingExam?.id ? [editingExam.id] : [];
      if (editingExam) {
        const updated = { ...editingExam, ...payload, id: editingExam.id };
        if (isNetworkOnline()) {
          let updateQuery = supabase.from("exams").update(payload).eq("id", editingExam.id).eq("school_id", schoolId);
          if (isManager) updateQuery = updateQuery.eq("school_branch_id", branchId);
          const { error } = await updateQuery;
          if (error) throw error;
        } else {
          await queueExamMutation("exams", editingExam.id, "update", payload);
        }
        await db.exams.put({ ...updated, cached_at: new Date().toISOString() });
        setExams((prev) => prev.map((x) => x.id === editingExam.id ? updated : x));
      } else {
        const linkedClassIds = new Set(examAssessmentClasses.map((c: any) => String(c.id || "").trim()));
        const createdRows = subjectIdsToSave.map((subjectId) => {
          const matchingTeacherIds = Array.from(new Set(
            teacherSubjects
              .filter((assignment: any) => {
                const assignmentClassId = String(assignment.class_id || "").trim();
                const assignmentYear = String(assignment.academic_year || "").trim();
                const assignmentBranch = String(assignment.school_branch_id || classById[assignmentClassId]?.school_branch_id || classById[assignmentClassId]?.branch_id || "").trim();
                return linkedClassIds.has(assignmentClassId)
                  && String(assignment.subject_id || "").trim() === subjectId
                  && (!form.academic_year || !assignmentYear || assignmentYear === String(form.academic_year).trim())
                  && (!isManager || assignmentBranch === String(branchId || "").trim());
              })
              .map((assignment: any) => String(assignment.teacher_id || "").trim())
              .filter(Boolean)
          ));
          const selectedTeacherIsAssigned = matchingTeacherIds.includes(String(form.teacher_id || "").trim());
          const subjectTeacherId = selectedTeacherIsAssigned
            ? String(form.teacher_id).trim()
            : matchingTeacherIds.length === 1
              ? matchingTeacherIds[0]
              : "";
          const id = makeId();
          return {
            ...payload,
            id,
            subject_id: subjectId,
            subject: subjectById[subjectId]?.subject_name || null,
            teacher_id: subjectTeacherId || null,
            teacher: subjectTeacherId && teacherById[subjectTeacherId]
              ? personName(teacherById[subjectTeacherId])
              : null,
            created_by: user?.id || null,
            created_at: new Date().toISOString(),
          };
        });

        if (isNetworkOnline()) {
          const { error } = await supabase.from("exams").insert(createdRows);
          if (error) throw error;
        } else {
          for (const row of createdRows) {
            await queueExamMutation("exams", row.id, "create", row);
          }
        }
        await db.exams.bulkPut(createdRows.map((row: any) => ({ ...row, cached_at: new Date().toISOString() })));
        setExams((prev) => [...createdRows, ...prev]);
        savedExamIds = createdRows.map((row: any) => row.id);
      }
      if (groupSplittingEnabled) {
        if (!savedExamIds.length) throw new Error("Could not determine exam IDs for group assignments.");
        const rows = savedExamIds.flatMap((examId) =>
          examAssessmentClasses.flatMap((cls: any) => (sectionGroups[cls.id] || []).map((g) => ({
            id: makeId(), exam_id: examId, school_id: schoolId,
            school_branch_id: isManager ? branchId : (editingExam?.school_branch_id || null),
            class_id: cls.id, group_number: Number(g.group_number), group_name: `Group ${g.group_number}`,
            student_count: Number(g.student_count), room: g.room.trim(), academic_year: form.academic_year,
          })))
        );
        if (!isNetworkOnline()) {
          for (const row of rows) await queueExamMutation("exam_student_groups", row.id, "create", row);
        } else {
          for (const examId of savedExamIds) {
            const { error: deleteError } = await supabase.from("exam_student_groups").delete().eq("exam_id", examId);
            if (deleteError) throw deleteError;
          }
          if (rows.length) { const { error: insertError } = await supabase.from("exam_student_groups").insert(rows); if (insertError) throw insertError; }
        }
      } else if (editingExam && isNetworkOnline()) {
        const { error: clearError } = await supabase.from("exam_student_groups").delete().eq("exam_id", editingExam.id);
        if (clearError) throw clearError;
      }
      flash("success", isNetworkOnline() ? t.savedMsg : `${t.savedMsg} (saved offline)`);
      setModalOpen(false);
      setEditingExam(null);
    } catch (err: any) {
      console.error("Error saving exam:", err);
      flash("error", err?.message || "Failed to save exam.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExam = (e: any) => {
    setDeleteTarget(e);
  };

  const confirmDeleteExam = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (isNetworkOnline()) {
        let q = supabase.from("exams").delete().eq("id", deleteTarget.id).eq("school_id", schoolId);
        if (isManager) q = q.eq("school_branch_id", branchId);
        const { error } = await q;
        if (error) throw error;
      } else {
        await queueExamMutation("exams", deleteTarget.id, "delete", {
          id: deleteTarget.id,
          school_id: schoolId,
          school_branch_id: deleteTarget.school_branch_id,
        });
      }
      await db.exams.delete(deleteTarget.id);
      setExams((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      setDeleteTarget(null);
      flash("success", isNetworkOnline() ? t.deletedMsg : `${t.deletedMsg} (queued offline)`);
    } catch (err: any) {
      setDeleteTarget(null);
      flash("error", err?.message || "Failed to delete exam.");
    } finally {
      setDeleting(false);
    }
  };

  /* ---------------- notifications (best effort) ---------------- */
  const notifyTeacher = async (teacherId: string, title: string, message: string, examId: string) => {
    const tch = teacherById[teacherId];
    if (!tch?.user_id) return;
    try {
      await supabase.from("notifications").insert([{
        user_id: tch.user_id, title, message, category: "exam", source: "school",
        school_id: schoolId || null, entity_type: "exam", entity_id: examId,
      }]);
    } catch (err) {
      console.error("Notification failed:", err);
    }
  };

  /* ---------------- papers ---------------- */
  const openPaper = async (paper: any) => {
    if (paper._offline_pending || !isNetworkOnline()) {
      flash("error", "This paper is stored on this device and cannot be opened from Supabase until it syncs.");
      return;
    }
    const w = window.open("", "_blank");
    try {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(paper.file_path, 600);
      if (error || !data?.signedUrl) throw error || new Error("No URL");
      if (w) { w.opener = null; w.location.href = data.signedUrl; }
    } catch (err: any) {
      if (w) w.close();
      flash("error", err?.message || "Could not open the paper.");
    }
  };

  const reviewPaper = async (paper: any, exam: any, status: "approved" | "rejected", note = "") => {
    try {
      const patch = { status, review_note: note || null, reviewed_by: user?.id || null, reviewed_at: new Date().toISOString() };
      if (isNetworkOnline()) {
        const { error } = await supabase.from("exam_papers").update(patch).eq("id", paper.id).eq("exam_id", exam.id);
        if (error) throw error;
      } else {
        await queueExamMutation("exam_papers", paper.id, "update", patch);
      }
      await db.examPapers.put({ ...paper, ...patch, cached_at: new Date().toISOString() });
      setPapers((prev) => prev.map((p) => (p.id === paper.id ? { ...p, ...patch } : p)));
      flash("success", status === "approved" ? t.approvedMsg : t.rejectedMsg);
      if (paper.teacher_id) {
        notifyTeacher(
          paper.teacher_id,
          status === "approved" ? "Exam paper approved" : "Exam paper rejected",
          `${exam.exam_name} (${subjectLabel(exam)}): ${status === "approved" ? "approved" : `rejected — ${note}`}`,
          exam.id
        );
      }
    } catch (err: any) {
      flash("error", err?.message || "Failed to update paper.");
    }
  };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    if (!rejectNote.trim()) { flash("error", t.reasonRequired); return; }
    await reviewPaper(rejectTarget.paper, rejectTarget.exam, "rejected", rejectNote.trim());
    setRejectTarget(null);
    setRejectNote("");
  };

  const handleUpload = async (exam: any, file?: File | null) => {
    if (!file || !myTeacher) return;
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!["pdf", "doc", "docx"].includes(ext)) { flash("error", t.badFile); return; }
    if (file.size > MAX_FILE_MB * 1024 * 1024) { flash("error", t.tooBig.replace("{n}", String(MAX_FILE_MB))); return; }
    if (deadlinePassed(exam)) { flash("error", t.deadlinePassed); return; }

    setUploadingId(exam.id);
    try {
      const paperId = makeId();
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${schoolId || "school"}/${exam.id}/${paperId}-${safe}`;
      const paper = {
        id: paperId, exam_id: exam.id, teacher_id: myTeacher.id,
        file_path: path, file_name: file.name, file_type: ext,
        status: "pending", submitted_at: new Date().toISOString(),
      };
      const queuePaperUpload = async () => {
        await queueExamMutation("exam_papers", paperId, "create", {
          ...paper,
          _offline_file_blob: file,
          _offline_file_type: file.type || "application/octet-stream",
          _offline_bucket: BUCKET,
        });
        (paper as any)._offline_pending = true;
      };
      if (isNetworkOnline()) {
        try {
          const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined, upsert: true });
          if (upErr) throw upErr;
          const { error } = await supabase.from("exam_papers").insert([paper]);
          if (error) throw error;
        } catch {
          await queuePaperUpload();
        }
      } else {
        await queuePaperUpload();
      }
      await db.examPapers.put({ ...paper, cached_at: new Date().toISOString() });
      setPapers((prev) => [paper, ...prev]);
      flash("success", isNetworkOnline() ? t.uploadedMsg : `${t.uploadedMsg} (saved offline; upload pending)`);
    } catch (err: any) {
      console.error("Upload failed:", err);
      flash("error", err?.message || "Upload failed.");
    } finally {
      setUploadingId(null);
    }
  };

  /* ---------------- invigilators ---------------- */
  const invExam = invExamId ? examById[invExamId] : null;
  const invSections = invExam ? sectionsOf(invExam) : [];

  useEffect(() => {
    if (!invExamId) { setInvDraft({}); return; }
    const draft: Record<string, { teacher_id: string; room: string }> = {};
    (invigilatorsByExam[invExamId] || []).forEach((i) => {
      draft[i.class_id] = { teacher_id: i.teacher_id, room: i.room || "" };
    });
    setInvDraft(draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invExamId]);

  const busyFor = (teacherId: string, exam: any, classId: string) => {
    if (!teacherId) return false;
    const savedClash = invigilators.some((iv) => {
      if (iv.teacher_id !== teacherId) return false;
      if (iv.exam_id === exam.id && iv.class_id === classId) return false;
      const other = examById[iv.exam_id];
      return !!other && overlaps(exam, other);
    });
    if (savedClash) return true;
    const draftEntries = Object.entries(invDraft) as Array<[string, { teacher_id: string; room: string }]>;
    return draftEntries.some(([cid, d]) => cid !== classId && d.teacher_id === teacherId);
  };

  const invigilatorOptions = (_exam: any) => teachers;

  const saveInvigilator = async (exam: any, cls: any) => {
    const d = invDraft[cls.id] || { teacher_id: "", room: "" };
    const existing = invigilators.find((i) => i.exam_id === exam.id && i.class_id === cls.id);
    try {
      if (!d.teacher_id) {
        if (existing) {
          if (isNetworkOnline()) {
            const { error } = await supabase.from("exam_invigilators").delete().eq("id", existing.id).eq("exam_id", exam.id);
            if (error) throw error;
          } else {
            await queueExamMutation("exam_invigilators", existing.id, "delete", { id: existing.id, exam_id: exam.id });
          }
          await db.examInvigilators.delete(existing.id);
          setInvigilators((prev) => prev.filter((i) => i.id !== existing.id));
          flash("success", t.invRemoved);
        }
        return;
      }
      const id = existing?.id || makeId();
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      const authUserId = authData.user?.id;

      const payload = {
        id,
        exam_id: exam.id,
        class_id: cls.id,
        teacher_id: d.teacher_id,
        room: d.room || null,
        assigned_by: authUserId,
      };

      let savedRow = payload;
      if (isNetworkOnline()) {
        const res = existing
          ? await supabase.from("exam_invigilators").update(payload).eq("id", existing.id).eq("exam_id", exam.id).select().single()
          : await supabase.from("exam_invigilators").insert([payload]).select().single();
        if (res.error) throw res.error;
        savedRow = res.data;
      } else {
        await queueExamMutation("exam_invigilators", id, existing ? "update" : "create", payload);
      }
      await db.examInvigilators.put({ ...savedRow, cached_at: new Date().toISOString() });
      setInvigilators((prev) => [...prev.filter((i) => i.id !== id), savedRow]);
      flash("success", isNetworkOnline() ? t.invSaved : `${t.invSaved} (offline)`);
      if (!existing || existing.teacher_id !== d.teacher_id) {
        notifyTeacher(
          d.teacher_id, "Invigilation duty",
          `${exam.exam_name} — ${cls.class_name}, ${formatCalendarDate(exam.exam_date, calendarType)} ${fmtTime(exam.start_time)}–${fmtTime(exam.end_time)}`,
          exam.id
        );
      }
    } catch (err: any) {
      console.error("[INVIGILATOR SAVE ERROR]", err);
      flash("error", err?.message || "Failed to save invigilator.");
    }
  };

  /* ---------------- deadlines ---------------- */
  const saveDeadline = async (exam: any) => {
    const raw = deadlineDraft[exam.id];
    if (raw === undefined) return;
    try {
      const iso = fromLocalInput(raw);
      const patch = { paper_deadline: iso, updated_by: user?.id || null };
      if (isNetworkOnline()) {
        let q = supabase.from("exams").update(patch).eq("id", exam.id).eq("school_id", schoolId);
        if (isManager) q = q.eq("school_branch_id", branchId);
        const { error } = await q;
        if (error) throw error;
      } else {
        await queueExamMutation("exams", exam.id, "update", patch);
      }
      await db.exams.update(exam.id, { ...patch, cached_at: new Date().toISOString() });
      setExams((prev) => prev.map((e) => (e.id === exam.id ? { ...e, ...patch } : e)));
      setDeadlineDraft((prev) => { const n = { ...prev }; delete n[exam.id]; return n; });
      flash("success", t.savedMsg);
    } catch (err: any) {
      flash("error", err?.message || "Failed to save deadline.");
    }
  };

  /* ---------------- reports ---------------- */
  const reportRows = useMemo(() => {
    const rows: any[] = [];
    filteredExams.forEach((e) => {
      const secs = sectionsOf(e);
      const paper = latestPaper(e.id);
      (secs.length ? secs : [null]).forEach((c: any) => {
        const iv = c ? (invigilatorsByExam[e.id] || []).find((i) => i.class_id === c.id) : null;
        rows.push({
          exam: e.exam_name, subject: subjectLabel(e), grade: e.grade || "", section: c?.class_name || "",
          date: formatCalendarDate(e.exam_date, calendarType), start: fmtTime(e.start_time), end: fmtTime(e.end_time),
          room: iv?.room || e.room || "", subjectTeacher: subjectTeacherLabel(e),
          invigilator: iv ? personName(teacherById[iv.teacher_id]) : "", paper: paper?.status || "none",
        });
      });
    });
    return rows;
  }, [filteredExams, papers, invigilators, classes, teachers, subjects, calendarType]);

  const reportHeaders = ["Exam", "Subject", "Grade", "Section", "Date", "Start", "End", "Room", "Subject Teacher", "Invigilator", "Paper"];
  const reportKeys = ["exam", "subject", "grade", "section", "date", "start", "end", "room", "subjectTeacher", "invigilator", "paper"];

  const exportCsv = () => {
    const lines = [reportHeaders.join(",")].concat(
      reportRows.map((r) => reportKeys.map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(","))
    );
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `exam-schedule-${localToday()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const printReport = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    const head = reportHeaders.map((h) => `<th>${esc(h)}</th>`).join("");
    const body = reportRows.map((r) => `<tr>${reportKeys.map((k) => `<td>${esc(r[k])}</td>`).join("")}</tr>`).join("");
    w.document.write(`<html><head><title>Exam schedule</title><style>
      body{font-family:Arial,sans-serif;padding:24px}h1{font-size:18px}
      table{border-collapse:collapse;width:100%;font-size:12px}
      th,td{border:1px solid #999;padding:6px;text-align:left}th{background:#eee}
    </style></head><body><h1>${esc(t.title)}</h1><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  /* ---------------- Assessment Setup & Setup Tab ---------------- */
  const loadAssessmentSetup = async () => {
    if (!schoolId || !schoolAcademicYear) {
      flash("error", "School academic year is not configured in School Settings.");
      return;
    }

    setAssessmentLoading(true);

    try {
      const dbCalendarType =
        calendarType?.toLowerCase() === "ethiopian"
          ? "ETH"
          : calendarType?.toLowerCase() === "gregorian"
            ? "GRE"
            : calendarType;

      const { data: structuresData, error } = await supabase
        .from("assessment_structures")
        .select("*")
        .eq("school_id", schoolId)
        .eq("academic_year", schoolAcademicYear)
        .eq("calendar_type", dbCalendarType)
        .order("version", { ascending: false });

      if (error) throw error;

      const rawStructures = structuresData || [];
      const structureIds = rawStructures.map((x: any) => x.id);

      let links: any[] = [];

      if (structureIds.length) {
        const { data, error: linkErr } = await supabase
          .from("assessment_structure_classes")
          .select("structure_id, class_id")
          .in("structure_id", structureIds);

        if (linkErr) throw linkErr;

        links = data || [];
      }

      const linksByStructure = new Map<string, string[]>();

      links.forEach((link: any) => {
        const arr = linksByStructure.get(link.structure_id) || [];
        arr.push(link.class_id);
        linksByStructure.set(link.structure_id, arr);
      });

      let structures = rawStructures.map((x: any) => ({
        ...x,
        _classIds: linksByStructure.get(x.id) || (x.class_id ? [x.class_id] : []),
      }));

      if (isManager && branchId) {
        const branchClassIds = new Set(
          classes
            .filter((c: any) => c.school_branch_id === branchId)
            .map((c: any) => c.id)
        );

        structures = structures.filter((x: any) =>
          x._classIds.some((id: string) => branchClassIds.has(id))
        );
      }

      setAssessmentStructures(structures);
    } catch (error: any) {
      flash("error", error?.message || "Could not load assessment setup.");
    } finally {
      setAssessmentLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "setup" && schoolId && schoolAcademicYear) {
      loadAssessmentSetup();
    }
  }, [tab, schoolId, schoolAcademicYear, calendarType]);

  const openSetupAssessmentModal = () => {
    setEditingAssessmentId(null);
    setAssessmentViewOnly(false);
    setAssessmentClassIds([]);
    setAssessmentStructureName("Default Assessment");
    setAssessmentComponents(defaultAssessmentComponents(makeId));
    setAssessmentModalOpen(true);
  };

  const selectedAssessmentStructure = useMemo(() => {
    const wanted = [...assessmentClassIds].sort();
    if (!wanted.length) return null;
    return assessmentStructures.find((x: any) => {
      const ids = [...(x._classIds || (x.class_id ? [x.class_id] : []))].sort();
      return x.status !== "locked" && ids.length === wanted.length && ids.every((id: string, i: number) => id === wanted[i]);
    }) || assessmentStructures.find((x: any) => {
      const ids = [...(x._classIds || (x.class_id ? [x.class_id] : []))].sort();
      return ids.length === wanted.length && ids.every((id: string, i: number) => id === wanted[i]);
    }) || null;
  }, [assessmentStructures, assessmentClassIds]);

  const assessmentTotal = assessmentComponents.reduce((sum: number, item: any) => sum + (Number(item.max_marks) || 0), 0);

  const openAssessmentEditor = async (structure: any | null = null) => {
    setEditingAssessmentId(structure?.id || null);
    setAssessmentViewOnly(false);
    if (!structure) {
      setAssessmentClassIds([]);
      setAssessmentStructureName("Default Assessment");
      setAssessmentComponents(defaultAssessmentComponents(makeId));
    } else {
      setAssessmentClassIds(structure._classIds || (structure.class_id ? [structure.class_id] : []));
      setAssessmentStructureName(structure.structure_name || "Default Assessment");
      const { data, error } = await supabase.from("assessment_components").select("*")
        .eq("structure_id", structure.id).order("sort_order", { ascending: true });
      if (error) return flash("error", error.message);
      setAssessmentComponents(data || []);
    }
    setAssessmentModalOpen(true);
  };

  const saveAssessmentStructure = async (activate = false) => {
    const selectedGradeNames = Array.from(new Set(
      classes
        .filter((c: any) => assessmentClassIds.includes(c.id))
        .map((c: any) => String(c.grade || "").trim())
        .filter(Boolean)
    ));
    if (!selectedGradeNames.length) return flash("error", "Select at least one grade.");

    const selectedClassIds = classes
      .filter((c: any) =>
        selectedGradeNames.includes(String(c.grade || "").trim()) &&
        (!isManager || c.school_branch_id === branchId)
      )
      .map((c: any) => c.id);

    if (!selectedClassIds.length) return flash("error", "No sections were found for the selected grades.");
    if (isManager && selectedClassIds.some((id) => !classes.some((c: any) => c.id === id && c.school_branch_id === branchId))) {
      return flash("error", "Managers can only include classes from their assigned branch.");
    }
    if (!schoolAcademicYear) return flash("error", "Set Academic Year in School Settings first.");
    if (!assessmentComponents.length || assessmentComponents.some((x: any) => !String(x.component_name || "").trim() || !(Number(x.max_marks) > 0))) {
      return flash("error", "Every component needs a name and a mark greater than zero.");
    }
    if (Math.abs(assessmentTotal - 100) > 0.0001) {
      return flash("error", `Assessment components must total exactly 100. Current total: ${assessmentTotal}.`);
    }
    setAssessmentSaving(true);
    try {
      const current = editingAssessmentId
        ? assessmentStructures.find((x: any) => x.id === editingAssessmentId) || null
        : selectedAssessmentStructure;
      const anchorClassId = current?.class_id && selectedClassIds.includes(current.class_id)
        ? current.class_id
        : selectedClassIds[0];

      const fetchVersions = async () => {
        const dbCalendarType =
          calendarType?.toLowerCase() === "ethiopian"
            ? "ETH"
            : calendarType?.toLowerCase() === "gregorian"
              ? "GRE"
              : calendarType;

        const { data: structures, error } = await supabase
          .from("assessment_structures")
          .select("*")
          .eq("school_id", schoolId)
          .eq("academic_year", schoolAcademicYear)
          .eq("calendar_type", dbCalendarType)
          .eq("status", "active")
          .order("version", { ascending: false });

        if (error) throw error;

        const merged = new Map<string, any>();

        [
          ...(structures || []),
          ...assessmentStructures.filter((x: any) =>
            x.class_id === anchorClassId &&
            x.school_id === schoolId &&
            x.academic_year === schoolAcademicYear &&
            x.calendar_type === dbCalendarType
          )
        ].forEach((row: any) => merged.set(row.id, row));

        return Array.from(merged.values());
      };
      let versions = await fetchVersions();

      let structureId = current?.id;
      let shouldCreateVersion = !current || current.status !== "draft";
      if (current && current.status === "draft") {
        const { data: currentScores, error: currentScoreError } = await supabase.from("student_assessment_scores")
          .select("id").eq("structure_id", current.id).limit(1);
        if (currentScoreError) throw currentScoreError;
        if (currentScores?.length) shouldCreateVersion = true;
      }

      if (shouldCreateVersion) {
        const structurePayload = {
          school_id: schoolId,
          class_id: anchorClassId,
          academic_year: schoolAcademicYear,
          calendar_type:
            calendarType?.toLowerCase() === "ethiopian" ? "ETH" :
            calendarType?.toLowerCase() === "gregorian" ? "GRE" : calendarType,
          structure_name: assessmentStructureName.trim() || "Default Assessment",
          total_marks: 100,
          status: "draft",
          created_by: user?.id || null,
        };

        let nextVersion = Math.max(
          0,
          ...versions.map((x: any) => Number(x.version) || 0)
        ) + 1;
        let { data: created, error } = await supabase.from("assessment_structures")
          .insert({ ...structurePayload, version: nextVersion }).select().single();

        if (error && error.code === "23505") {
          versions = await fetchVersions();
          nextVersion = Math.max(0, ...versions.map((x: any) => Number(x.version) || 0)) + 1;
          const retry = await supabase.from("assessment_structures")
            .insert({ ...structurePayload, version: nextVersion }).select().single();
          created = retry.data;
          error = retry.error;
        }
        if (error) throw error;
        structureId = created.id;
      } else {
        const { error } = await supabase.from("assessment_structures").update({
          structure_name: assessmentStructureName.trim() || "Default Assessment", total_marks: 100,
        }).eq("id", structureId);
        if (error) throw error;
        const { error: deleteLinksError } = await supabase.from("assessment_structure_classes").delete().eq("structure_id", structureId);
        if (deleteLinksError) throw deleteLinksError;
        const { error: deleteError } = await supabase.from("assessment_components").delete().eq("structure_id", structureId);
        if (deleteError) throw deleteError;
      }

      const { error: linkError } = await supabase.from("assessment_structure_classes").insert(
        selectedClassIds.map((class_id) => ({ structure_id: structureId, class_id, created_by: user?.id || null }))
      );
      if (linkError) throw linkError;

      const payload = assessmentComponents.map((x: any, index: number) => ({
        structure_id: structureId, component_name: String(x.component_name).trim(),
        component_code: String(x.component_code || x.component_name).trim().toUpperCase().replace(/\s+/g, "_"),
        max_marks: Number(x.max_marks),
        frequency: ["MID", "FINAL"].includes(String(x.component_code || "").trim().toUpperCase()) || /mid\s*exam|final\s*exam/i.test(String(x.component_name || "")) ? "once" : (x.frequency === "multiple" ? "multiple" : "once"),
        sort_order: index + 1,
      }));
      const { error: componentError } = await supabase.from("assessment_components").insert(payload);
      if (componentError) throw componentError;

      if (activate) {
        const previousActive = assessmentStructures.filter((x: any) =>
          x.status === "active" && x.id !== structureId &&
          (x._classIds || [x.class_id]).some((id: string) => selectedClassIds.includes(id))
        );
        for (const previous of previousActive) {
          const { error: lockError } = await supabase.from("assessment_structures").update({ status: "locked" }).eq("id", previous.id);
          if (lockError) throw lockError;
        }
        const { error: activateError } = await supabase.from("assessment_structures").update({ status: "active" }).eq("id", structureId);
        if (activateError) throw activateError;
      }
      flash("success", activate ? "Assessment structure activated successfully." : "Assessment structure saved as draft.");
      setAssessmentModalOpen(false);
      setEditingAssessmentId(null);
      await loadAssessmentSetup();
    } catch (error: any) {
      flash("error", error?.message || "Could not save assessment structure.");
    } finally {
      setAssessmentSaving(false);
    }
  };

  /* ---------------- Continuous Assessment ---------------- */
  const loadContinuousAssessment = async () => {
    if (!schoolId || !schoolAcademicYear) return;
    const cacheKey = `maamulx_continuous_assessment_${schoolId}_${schoolAcademicYear}`;
    setCaLoading(true);
    try {
      let structureQuery = supabase.from("assessment_structures").select("*")
        .eq("school_id", schoolId).eq("academic_year", schoolAcademicYear).eq("status", "active");
      const { data: structures, error: structureError } = await structureQuery;
      if (structureError) throw structureError;
      const structureIds = (structures || []).map((x: any) => x.id);
      const { data: links, error: linksError } = structureIds.length
        ? await supabase.from("assessment_structure_classes").select("structure_id,class_id").in("structure_id", structureIds)
        : { data: [], error: null };
      if (linksError) throw linksError;
      const classesByStructure = new Map<string, string[]>();
      (links || []).forEach((x: any) => classesByStructure.set(x.structure_id, [...(classesByStructure.get(x.structure_id) || []), x.class_id]));
      const packedStructures = (structures || []).map((x: any) => ({ ...x, _classIds: classesByStructure.get(x.id) || (x.class_id ? [x.class_id] : []) }));

      const { data: activities, error: activityError } = await supabase.from("assessment_activities")
        .select("*, assessment_components(component_name,component_code,max_marks,frequency), classes(class_name,grade,section), subjects(subject_name), assessment_activity_scores(id,student_id,marks,is_absent,is_excused,remarks)")
        .eq("school_id", schoolId).eq("academic_year", schoolAcademicYear).order("created_at", { ascending: false });
      if (activityError) throw activityError;

      let assignments: any[] = [];
      if (isTeacher && myTeacher) {
        const { data, error: assignmentError } = await supabase.from("teacher_assignments")
          .select("class_id,subject_id,academic_year,school_branch_id")
          .eq("teacher_id", myTeacher.id).eq("school_id", schoolId).eq("academic_year", schoolAcademicYear);
        if (assignmentError) throw assignmentError;
        assignments = data || [];
      }

      setCaStructures(packedStructures);
      setCaRows(activities || []);
      setCaAssignments(assignments);
      const inlineSeed: Record<string, string> = {};
      (activities || []).forEach((act: any) => {
        const scores = act.assessment_activity_scores || [];
        const entered = scores.filter((s: any) => s.marks !== null && s.marks !== undefined && !s.is_absent && !s.is_excused);
        const total = entered.reduce((sum: number, s: any) => sum + Number(s.marks || 0), 0);
        inlineSeed[act.id] = entered.length ? String(total) : "";
      });
      setCaInlineMarks(inlineSeed);
      try {
        localStorage.setItem(cacheKey, JSON.stringify({
          structures: packedStructures, activities: activities || [], assignments,
          savedAt: new Date().toISOString(),
        }));
      } catch { /* cache is optional */ }
    } catch (e: any) {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          setCaStructures(parsed.structures || []);
          setCaRows(parsed.activities || []);
          setCaAssignments(parsed.assignments || []);
        } else {
          throw new Error(e?.message || "No cached Continuous Assessment data is available.");
        }
      } catch (cacheError: any) {
        flash("error", cacheError?.message || e?.message || "Could not load Continuous Assessment.");
      }
    } finally { setCaLoading(false); }
  };

  useEffect(() => {
    if (tab === "continuous" && schoolId && schoolAcademicYear) loadContinuousAssessment();
  }, [tab, schoolId, schoolAcademicYear]);

  const openCaForm = async (activity: any = null) => {
    setCaEditingId(activity?.id || null);
    setCaFormReadOnly(Boolean(activity && (!isTeacher || activity.created_by !== user?.id)));
    setCaReviewNote("");
    setCaScores({});
    setCaScoreMeta({});
    setCaStudents([]);
    if (activity) {
      const activityClass = (classes || []).find((item: any) => item.id === activity.class_id);
      setCaGrade(String(activityClass?.grade || activity.classes?.grade || ""));
      setCaStructureId(activity.structure_id);
      setCaComponentId(activity.component_id);
      setCaClassId(activity.class_id);
      setCaSubjectId(activity.subject_id);
      setCaSemester(String(activity.semester));
      setCaName(activity.activity_name);
      setCaDate(activity.activity_date || "");
      setCaMaxMarks(String(activity.max_marks));
      await loadCaComponents(activity.structure_id);
      setCaComponentId(activity.component_id);
    } else {
      setCaStructureId("");
      setCaComponentId("");
      setCaClassId("");
      setCaGrade("");
      setCaSubjectId("");
      setCaSemester("1");
      setCaName("");
      setCaDate("");
      setCaMaxMarks("10");
      setCaFormReadOnly(false);
    }
    setCaFormOpen(true);
  };

  const handleSaveInlineTableMarks = async (submit = false) => {
    if (!isNetworkOnline()) return flash("error", caT.onlineRequired);
    const editableActivities = caRows.filter((a: any) => {
      if (isTeacher && a.created_by !== user?.id) return false;
      return String(a.status || "").toLowerCase() !== "approved";
    });
    if (!editableActivities.length) {
      return flash("error", "No unapproved activities available to update.");
    }

    setCaSaving(true);
    try {
      for (const act of editableActivities) {
        const rawVal = caInlineMarks[act.id];
        if (rawVal === undefined || rawVal === "") {
          if (submit && isTeacher && act.created_by === user?.id) {
            const { error: stErr } = await supabase
              .from("assessment_activities")
              .update({ status: "submitted" })
              .eq("id", act.id);
            if (stErr) throw stErr;
          }
          continue;
        }
        const numVal = Number(rawVal);
        const max = Number(act.max_marks || 100);
        if (!Number.isFinite(numVal) || numVal < 0 || numVal > max) {
          setCaSaving(false);
          return flash("error", `Marks for "${act.activity_name}" must be between 0 and ${max}.`);
        }

        const existingScores = act.assessment_activity_scores || [];
        if (existingScores.length === 1) {
          const { error: scErr } = await supabase
            .from("assessment_activity_scores")
            .update({ marks: numVal, updated_by: user?.id || null })
            .eq("id", existingScores[0].id);
          if (scErr) throw scErr;
        } else if (existingScores.length > 1) {
          const perStudent = Number((numVal / existingScores.length).toFixed(2));
          const rows = existingScores.map((sc: any) => ({
            activity_id: act.id,
            student_id: sc.student_id,
            marks: perStudent,
            is_absent: false,
            is_excused: false,
            remarks: sc.remarks || null,
            entered_by: user?.id || null,
            updated_by: user?.id || null,
          }));
          const { error: upErr } = await supabase
            .from("assessment_activity_scores")
            .upsert(rows, { onConflict: "activity_id,student_id" });
          if (upErr) throw upErr;
        }

        const nextStatus = submit ? "submitted" : "draft";
        const { error: actErr } = await supabase
          .from("assessment_activities")
          .update({ status: nextStatus })
          .eq("id", act.id);
        if (actErr) throw actErr;
      }

      flash("success", submit ? (caT.marksSubmitted || "Marks submitted to approve.") : (caT.marksSaved || "Marks saved as Draft."));
      await loadContinuousAssessment();
    } catch (e: any) {
      flash("error", e?.message || "Could not save marks.");
    } finally {
      setCaSaving(false);
    }
  };

  const selectedCaStructure = caStructures.find((x: any) => x.id === caStructureId);
  const availableCaClasses = (classes || []).filter((c: any) => selectedCaStructure?._classIds?.includes(c.id));
  const teacherCaClasses = isTeacher
    ? availableCaClasses.filter((c: any) => caAssignments.some((x: any) => x.class_id === c.id))
    : availableCaClasses;
  const availableCaGrades = [...new Set<string>(teacherCaClasses.map((c: any) => String(c.grade || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const caClassesForGrade = teacherCaClasses.filter((c: any) => String(c.grade || "").trim() === caGrade);
  const caSectionLabel = (c: any) => String(c.section || c.class_name || "Section").trim();

  // Section tabs for the Continuous Assessment register, matching Formal Exam.
  const caRegisterSections = useMemo(() => {
    if (caGradeFilter === "all" || !caAssessmentFilter) return [];
    const relevantRows = caRows.filter((row: any) =>
      (!isTeacher || row.created_by === user?.id) &&
      row.component_id === caAssessmentFilter &&
      (caSemesterFilter === "all" || String(row.semester || row.assessment_semester || "") === caSemesterFilter) &&
      (caBranchFilter === "all" || String(row.classes?.school_branch_id || "") === caBranchFilter) &&
      String(row.classes?.grade || "").trim() === caGradeFilter
    );
    const ids = [...new Set<string>(relevantRows.map((row: any) => String(row.class_id || row.classes?.id || "")).filter(Boolean))];
    return ids.map((id) => {
      const classInfo = classes.find((item: any) => String(item.id) === id) ||
        relevantRows.find((row: any) => String(row.class_id || row.classes?.id || "") === id)?.classes;
      const sectionRows = relevantRows.filter((row: any) => String(row.class_id || row.classes?.id || "") === id);
      const statuses = sectionRows.map((row: any) => String(row.status || "").toLowerCase());
      const status = statuses.length && statuses.every((value: string) => value === "approved")
        ? "published"
        : statuses.includes("submitted")
        ? "submitted"
        : statuses.includes("rejected")
        ? "rejected"
        : "draft";
      return { id, class_name: caSectionLabel(classInfo || {}), status };
    }).sort((a, b) => a.class_name.localeCompare(b.class_name, undefined, { numeric: true, sensitivity: "base" }));
  }, [caRows, classes, isTeacher, user?.id, caGradeFilter, caAssessmentFilter, caSemesterFilter, caBranchFilter]);

  useEffect(() => {
    if (!caRegisterSections.length) {
      if (caSelectedSectionId) setCaSelectedSectionId("");
      return;
    }
    if (!caRegisterSections.some((section: any) => section.id === caSelectedSectionId)) {
      setCaSelectedSectionId(caRegisterSections[0].id);
    }
  }, [caRegisterSections, caSelectedSectionId]);
  const availableCaComponents = caComponents.length && caComponents[0]?.structure_id === caStructureId
    ? caComponents.filter((component: any) => {
        const code = String(component.component_code || "").trim().toUpperCase();
        const name = String(component.component_name || "").trim().toLowerCase();
        return ["BOOK", "ASSIGN", "ASSIGNMENT", "QUIZ"].includes(code) ||
          /\bbook\b|\bassignment\b|\bquiz\b/.test(name);
      })
    : [];
  const loadCaComponents = async (structureId: string) => {
    setCaComponents([]); setCaComponentId("");
    if (!structureId) return;
    const { data, error } = await supabase.from("assessment_components").select("*").eq("structure_id", structureId).order("sort_order");
    if (error) { flash("error", error.message); return; }
    setCaComponents(data || []);
  };

  const saveCaActivity = async () => {
    const component = availableCaComponents.find((x: any) => x.id === caComponentId);
    const max = Number(caMaxMarks);
    if (!component) return flash("error", "Continuous Assessment supports Book Evaluation, Assignment and Quiz components only.");
    if (!caStructureId || !caComponentId || !caClassId || !caSubjectId || !caName.trim()) {
      return flash("error", "Complete the structure, component, grade, section, subject and activity name.");
    }
    if (!(max > 0) || max > Number(component?.max_marks || 0)) {
      return flash("error", `Activity maximum must be greater than 0 and not exceed ${component?.max_marks || 0}.`);
    }
    if (!isNetworkOnline()) return flash("error", caT.onlineRequired);

    setCaSaving(true);
    try {
      const payload: any = {
        school_id: schoolId,
        structure_id: caStructureId,
        component_id: caComponentId,
        class_id: caClassId,
        subject_id: caSubjectId,
        semester: Number(caSemester),
        academic_year: schoolAcademicYear,
        activity_name: caName.trim(),
        activity_date: caDate || null,
        max_marks: max,
      };
      if (!caEditingId) payload.created_by = user?.id;
      const result = caEditingId
        ? await supabase.from("assessment_activities").update({ ...payload, status: "draft" }).eq("id", caEditingId).select("id").single()
        : await supabase.from("assessment_activities").insert({ ...payload, status: "draft" }).select("id").single();
      if (result.error) throw result.error;

      flash("success", caT.saveActivity || "Activity saved.");
      setCaFormOpen(false);
      await loadContinuousAssessment();
    } catch (e: any) {
      flash("error", e?.message || "Could not save activity.");
    } finally {
      setCaSaving(false);
    }
  };

  const reviewCaActivity = async (activityId: string, decision: "approved" | "rejected") => {
    if (!isNetworkOnline()) return flash("error", caT.onlineRequired);
    setCaSaving(true);
    try {
      const { error } = await supabase.rpc("review_assessment_activity", {
        p_activity_id: activityId, p_decision: decision, p_review_note: caReviewNote.trim() || null
      });
      if (error) throw error;
      setCaSelectedIds((current) => current.filter((id) => id !== activityId));
      flash("success", decision === "approved" ? "Assessment activity approved and scores aggregated." : "Assessment activity rejected.");
      setCaReviewNote(""); await loadContinuousAssessment();
    } catch (e: any) { flash("error", e?.message || "Could not review activity."); }
    finally { setCaSaving(false); }
  };

  const bulkApproveCaActivities = async () => {
    if (!isNetworkOnline()) return flash("error", caT.onlineRequired);
    const selected = caRows.filter((activity: any) =>
      caSelectedIds.includes(activity.id) && activity.status === "submitted"
    );
    if (!selected.length) return flash("error", "Select at least one submitted activity to approve.");
    setCaSaving(true);
    try {
      const results = await Promise.all(selected.map((activity: any) => supabase.rpc("review_assessment_activity", {
        p_activity_id: activity.id,
        p_decision: "approved",
        p_review_note: caReviewNote.trim() || null,
      })));
      const failed = results.find((result: any) => result.error);
      if (failed?.error) throw failed.error;
      setCaSelectedIds([]);
      setCaReviewNote("");
      flash("success", `${selected.length} assessment ${selected.length === 1 ? "activity was" : "activities were"} approved successfully.`);
      await loadContinuousAssessment();
    } catch (e: any) {
      flash("error", e?.message || "Some selected activities could not be approved. Refresh the list and check their status.");
      await loadContinuousAssessment();
    } finally { setCaSaving(false); }
  };

  const reopenCaActivityForEdit = async (activity: any) => {
    if (!canManageExams || !activity?.id || activity.status === "draft") return;
    if (!isNetworkOnline()) return flash("error", caT.onlineRequired);
    const confirmed = window.confirm(
      String(caT.openToEditConfirm || continuousAssessmentTranslations.en.openToEditConfirm)
        .replace("{name}", String(activity.activity_name || ""))
    );
    if (!confirmed) return;
    setCaSaving(true);
    try {
      const { error } = await supabase.rpc("reopen_assessment_activity_for_edit", {
        p_activity_id: activity.id,
      });
      if (error) throw error;
      setCaSelectedIds((current) => current.filter((id) => id !== activity.id));
      flash("success", String(caT.reopenedToDraft || continuousAssessmentTranslations.en.reopenedToDraft)
        .replace("{name}", String(activity.activity_name || "")));
      await loadContinuousAssessment();
    } catch (e: any) {
      flash("error", e?.message || "Could not reopen this activity for editing.");
    } finally { setCaSaving(false); }
  };

  const openCaPreview = async (activity: any) => {
    setCaPreview(activity);
    setCaPreviewStudents([]);
    setCaPreviewLoading(true);
    const studentIds = [...new Set((activity.assessment_activity_scores || []).map((score: any) => score.student_id).filter(Boolean))];
    const rosterCacheKey = `maamulx_ca_roster_${schoolId}_${activity.class_id}_${activity.academic_year || schoolAcademicYear}`;
    try {
      if (studentIds.length && isNetworkOnline()) {
        const { data, error } = await supabase.from("students")
          .select("id,first_name,second_name,last_name,admission_number")
          .in("id", studentIds);
        if (error) throw error;
        const roster = data || [];
        setCaPreviewStudents(roster);
        try { localStorage.setItem(rosterCacheKey, JSON.stringify(roster)); } catch { /* optional cache */ }
      } else {
        const cached = localStorage.getItem(rosterCacheKey);
        setCaPreviewStudents(cached ? JSON.parse(cached) : []);
      }
    } catch {
      try {
        const cached = localStorage.getItem(rosterCacheKey);
        setCaPreviewStudents(cached ? JSON.parse(cached) : []);
      } catch { setCaPreviewStudents([]); }
    } finally {
      setCaPreviewLoading(false);
    }
  };

  /* ---------------- styling ---------------- */
  const cardClassName = `relative rounded-2xl p-4 sm:p-6 shadow-2xl transition-all duration-300 backdrop-blur-xl overflow-hidden ${
    darkMode
      ? "bg-[#111827]/80 border border-blue-500/20 shadow-[0_0_30px_-5px_rgba(59,130,246,0.12)]"
      : "bg-white/90 border border-blue-500/15 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.06)]"
  }`;
  const inp = inputClass(darkMode);
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";

  const managerTabs = [
    { id: "exams", label: t.tabExams, icon: <FileSpreadsheet size={15} /> },
    { id: "groups", label: "Groups & Rooms", icon: <Users size={15} /> },
    { id: "papers", label: t.tabPapers, icon: <FileText size={15} /> },
    { id: "invigilators", label: t.tabInvigilators, icon: <Users size={15} /> },
    { id: "deadlines", label: t.tabDeadlines, icon: <Clock size={15} /> },
    { id: "reports", label: t.tabReports, icon: <Printer size={15} /> },
    { id: "continuous", label: "Exam Entry", icon: <FileSpreadsheet size={15} /> },
    ...(isOwner || isManager ? [{ id: "setup", label: t.tabSetup, icon: <SlidersHorizontal size={15} /> }] : []),
  ];
  const teacherTabs = [
    { id: "created", label: t.tabCreated, icon: <FileText size={15} /> },
    { id: "assigned", label: t.tabAssigned, icon: <ShieldCheck size={15} /> },
    { id: "continuous", label: "Exam Entry", icon: <FileSpreadsheet size={15} /> },
  ];
  const tabs = isTeacher ? teacherTabs : managerTabs;

  const openGroupPreview = async (exam: any) => {
    setGroupPreviewExam(exam); setGroupPreviewData([]); setGroupPreviewLoading(true);
    try {
      const { data: groupRows, error: groupErr } = await supabase.from("exam_student_groups").select("class_id,group_number,group_name,student_count,room").eq("exam_id", exam.id).order("group_number");
      if (groupErr) throw groupErr;
      const packed: any[] = [];
      for (const cls of sectionsOf(exam)) {
        const rows = (groupRows || []).filter((r: any) => r.class_id === cls.id).sort((a: any, b: any) => a.group_number - b.group_number);
        if (!rows.length) continue;
        const { data: enrollments, error: enrErr } = await supabase.from("student_classes").select("student_id,status").eq("class_id", cls.id).eq("academic_year", exam.academic_year);
        if (enrErr) throw enrErr;
        const ids = [...new Set((enrollments || []).filter((r: any) => !r.status || String(r.status).toLowerCase() === "active").map((r: any) => r.student_id).filter(Boolean))];
        const { data: students, error: stuErr } = ids.length ? await supabase.from("students").select("id,first_name,second_name,last_name,admission_number").in("id", ids) : { data: [], error: null };
        if (stuErr) throw stuErr;
        const roster = (students || []).sort((a: any, b: any) => String(a.admission_number || a.first_name || "").localeCompare(String(b.admission_number || b.first_name || "")));
        let offset = 0;
        rows.forEach((g: any) => { const count = Number(g.student_count || 0); packed.push({ class: cls, group: g, students: roster.slice(offset, offset + count) }); offset += count; });
      }
      setGroupPreviewData(packed);
    } catch (err: any) { flash("error", err?.message || "Could not load group rosters."); setGroupPreviewExam(null); }
    finally { setGroupPreviewLoading(false); }
  };

  const printGroupPreview = () => {
    const exam = groupPreviewExam; if (!exam) return;
    const escHtml = (v: any) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
    const pages = groupPreviewData.map((p: any) => `<section class="page"><header><h1>${escHtml(exam.exam_name)}</h1><h2>${escHtml(subjectLabel(exam))} · ${escHtml(p.class.class_name || p.class.grade || "Section")}</h2><div class="meta">Academic Year: ${escHtml(exam.academic_year || "")} · Date: ${escHtml(exam.exam_date || "")} · Group ${escHtml(p.group.group_number)} · Room ${escHtml(p.group.room)}</div></header><table><thead><tr><th>No.</th><th>Admission No.</th><th>Student Name</th><th>Signature</th></tr></thead><tbody>${p.students.map((st: any, i: number) => `<tr><td>${i + 1}</td><td>${escHtml(st.admission_number || "—")}</td><td>${escHtml([st.first_name, st.second_name, st.last_name].filter(Boolean).join(" "))}</td><td></td></tr>`).join("")}</tbody></table><footer>Students: ${p.students.length} · Room: ${escHtml(p.group.room)}</footer></section>`).join("");
    const w = window.open("", "_blank"); if (!w) return; w.document.write(`<html><head><title>Group roster</title><style>@page{size:A4 portrait;margin:15mm}body{font-family:Arial,sans-serif;color:#111}.page{page-break-after:always}h1{font-size:20px;margin:0 0 5px}h2{font-size:16px;margin:0 0 8px}.meta{font-size:11px;margin-bottom:16px}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #444;padding:7px;text-align:left}th{background:#eee}td:first-child{width:35px}td:last-child{width:100px}footer{margin-top:12px;font-size:12px;font-weight:bold}.page:last-child{page-break-after:auto}</style></head><body>${pages}</body></html>`); w.document.close(); w.focus(); w.print();
  };

  const EmptyState = ({ title, desc }: { title: string; desc?: string }) => (
    <div className="py-14 text-center flex flex-col items-center gap-3">
      <div className="p-4 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20"><Inbox size={32} /></div>
      <p className="text-sm font-bold">{title}</p>
      {desc && <p className={`text-xs max-w-sm ${mutedText}`}>{desc}</p>}
    </div>
  );

  if (!canManageExams && !isTeacher) {
    return <div className="p-8 text-center text-sm font-semibold text-rose-500">You do not have permission to access Exam Management.</div>;
  }

  /* ---------------- loading skeleton ---------------- */
  if (loading) {
    const skeletonCard = darkMode
      ? "border-white/10 bg-[#151A24]/80"
      : "border-slate-200 bg-white/80";

    const skeletonLine = darkMode
      ? "bg-slate-700/70"
      : "bg-slate-200";

    const skeletonSoft = darkMode
      ? "bg-slate-800/70"
      : "bg-slate-100";

    return (
      <div
        className={`relative min-h-screen overflow-x-hidden p-2 sm:p-3 font-sans ${
          darkMode
            ? "bg-[#0B1120] text-[#F8FAFC]"
            : "bg-[#F8FAFC] text-[#0F172A]"
        }`}
      >
        <NetworkSensor />

        <div
          className={`w-full p-4 sm:p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
            darkMode
              ? "bg-gradient-to-r from-[#0B1120] via-[#0B1120] to-[#0B1120] border-blue-500/30"
              : "bg-white border-blue-200"
          }`}
        >
          <div className="relative z-10 max-w-7xl mx-auto space-y-5">
            <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-700/20 pb-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className={`h-12 w-12 shrink-0 animate-pulse rounded-2xl ${skeletonLine}`} />
                <div className="flex-1 space-y-2">
                  <div className={`h-7 w-60 max-w-full animate-pulse rounded-lg ${skeletonLine}`} />
                  <div className={`h-4 w-80 max-w-full animate-pulse rounded-md ${skeletonSoft}`} />
                </div>
              </div>

              {canManageExams && (
                <div className={`h-11 w-full sm:w-44 animate-pulse rounded-xl ${skeletonLine}`} />
              )}
            </header>

            <div className="flex items-center gap-2 border-b border-slate-700/50 pb-3 overflow-x-auto">
              {Array.from({ length: isTeacher ? 2 : 6 }).map((_, index) => (
                <div
                  key={index}
                  className={`h-10 w-28 shrink-0 animate-pulse rounded-xl ${skeletonLine}`}
                />
              ))}
            </div>

            {canManageExams && (
              <section className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${skeletonCard}`}>
                <div className="flex items-center justify-between">
                  <div className={`h-4 w-24 animate-pulse rounded ${skeletonLine}`} />
                  <div className={`h-3 w-14 animate-pulse rounded ${skeletonSoft}`} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-10 animate-pulse rounded-xl ${skeletonSoft}`}
                    />
                  ))}
                </div>
              </section>
            )}

            {canManageExams && (
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className={`relative overflow-hidden rounded-2xl border p-5 ${skeletonCard}`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className={`h-3 w-28 animate-pulse rounded ${skeletonSoft}`} />
                        <div className={`h-8 w-14 animate-pulse rounded-lg ${skeletonLine}`} />
                      </div>
                      <div className={`h-11 w-11 animate-pulse rounded-2xl ${skeletonLine}`} />
                    </div>
                  </div>
                ))}
              </section>
            )}

            <section className={`overflow-hidden rounded-2xl border ${skeletonCard}`}>
              <div
                className={`hidden grid-cols-8 gap-4 border-b px-5 py-4 md:grid ${
                  darkMode
                    ? "border-white/10 bg-slate-900/40"
                    : "border-slate-200 bg-slate-50/80"
                }`}
              >
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className={`h-3 animate-pulse rounded ${skeletonLine}`}
                  />
                ))}
              </div>

              <div className="divide-y divide-slate-500/10">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-3 px-5 py-4 md:grid md:grid-cols-8 md:items-center md:gap-4"
                  >
                    <div className="space-y-2">
                      <div className={`h-4 w-32 max-w-full animate-pulse rounded ${skeletonLine}`} />
                      <div className={`h-3 w-16 animate-pulse rounded ${skeletonSoft}`} />
                    </div>

                    {Array.from({ length: 5 }).map((_, cellIndex) => (
                      <div
                        key={cellIndex}
                        className={`h-4 w-24 max-w-full animate-pulse rounded ${skeletonSoft}`}
                      />
                    ))}

                    <div className={`h-5 w-12 animate-pulse rounded ${skeletonLine}`} />

                    <div className="flex items-center gap-2 md:justify-end">
                      <div className={`h-8 w-8 animate-pulse rounded-lg ${skeletonLine}`} />
                      <div className={`h-8 w-8 animate-pulse rounded-lg ${skeletonLine}`} />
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

  /* =========================================================
     RENDER
  ========================================================= */
  return (
    <div id="exam-erp-root" className={`relative min-h-screen p-2 sm:p-1 md:p-2 space-y-2 transition-colors duration-300 overflow-x-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      <style>{`
        @keyframes caFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes caModalIn { from { opacity: 0; transform: translateY(12px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .page-modal-backdrop { animation: caFadeIn 180ms ease-out both; }
        .page-modal-panel { animation: caModalIn 220ms cubic-bezier(.2,.75,.25,1) both; }
        .page-modal-backdrop, .page-modal-panel, .ca-motion { will-change: opacity, transform; }
        @media (max-width: 767px) {
          .exam-mobile-tabs { scrollbar-width: thin; scrollbar-color: rgba(59,130,246,.75) transparent; }
          .exam-mobile-tabs::-webkit-scrollbar { height: 4px; }
          .exam-mobile-tabs::-webkit-scrollbar-thumb { background: rgba(59,130,246,.65); border-radius: 999px; }
          #exam-erp-root div:has(> table) { width: 100%; max-width: 100%; overflow-x: auto; overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch; }
          #exam-erp-root table { max-width: 100%; }
          #exam-erp-root th, #exam-erp-root td { overflow-wrap: anywhere; word-break: normal; }
          #exam-erp-root table:not(.min-w-\[900px\]):not(.min-w-\[780px\]):not(.min-w-\[760px\]):not(.min-w-\[700px\]) { table-layout: auto; }
          #exam-erp-root .overflow-x-auto { scrollbar-width: thin; scrollbar-color: rgba(59,130,246,.65) transparent; }
          #exam-erp-root .overflow-x-auto::-webkit-scrollbar { height: 4px; }
          #exam-erp-root .overflow-x-auto::-webkit-scrollbar-thumb { background: rgba(59,130,246,.6); border-radius: 999px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ca-motion, .page-modal-backdrop, .page-modal-panel { animation: none !important; transition: none !important; }
        }
      `}</style>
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

      <NetworkSensor />

      <div className={`w-full min-w-0 max-w-none p-3 sm:p-6 rounded-3xl border shadow-sm relative overflow-x-hidden ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        <div className="relative z-10 w-full min-w-0 space-y-6 max-w-7xl mx-auto">
          {/* HEADER */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 border-b border-slate-700/20 pb-4">
              <div className="flex items-center gap-3">
                <div className={`h-12 w-12 flex shrink-0 items-center justify-center rounded-2xl ${
                  darkMode ? 'bg-blue-500/15 text-blue-300 border border-blue-400/20' : 'bg-blue-100 text-blue-700 border border-blue-200'
                }`}>
                  <FileSpreadsheet size={24} />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black">{t.title}</h1>
                  <p className={`text-xs md:text-sm mt-1 ${mutedText}`}>{isTeacher ? t.subtitleTeacher : t.subtitleManager}</p>
                </div>
              </div>
            </div>

            {canManageExams && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {(isOwner || isManager) && (
                  <button
                    type="button"
                    onClick={openSetupAssessmentModal}
                    className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/30 transition cursor-pointer shrink-0"
                  >
                    <Settings2 size={18} /> {t.setupAssessmentBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={openCreate}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-green-600/30 transition cursor-pointer"
                >
                  <PlusCircle size={18} /> {t.addExam}
                </button>
              </div>
            )}
          </div>

          {setupError && (
            <div className="p-4 rounded-xl border bg-amber-500/10 border-amber-500/30 text-amber-500 text-xs sm:text-sm font-semibold flex items-center gap-2">
              <AlertTriangle size={18} className="shrink-0" /> {setupError}
            </div>
          )}

          {/* PAGE NAVIGATION */}
          <MobileTabScroller label="Exam sections">
            <div role="tablist" aria-label="Exam sections" className="exam-mobile-tabs flex w-max min-w-full items-center gap-2 border-b border-slate-700/50 pb-3">
            {tabs.map((x) => (
              <button
                key={x.id}
                onClick={() => {
                  setTab(x.id);
                  if (x.id === "setup") loadAssessmentSetup();
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                  tab === x.id
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                    : darkMode ? "bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-slate-200" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {x.icon} {x.label}
              </button>
            ))}
            </div>
          </MobileTabScroller>

      {/* ===================== EXAM ENTRY ===================== */}
{tab === "continuous" && (
  <div className="space-y-5 animate-[caFadeIn_220ms_ease-out]">
    {/* ERP Workspace Header */}
    <section
      className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 ${
        darkMode
          ? "border-blue-500/20 bg-gradient-to-br from-[#101c32] via-[#111827] to-[#0b1220]"
          : "border-blue-100 bg-gradient-to-br from-blue-50 via-white to-slate-50"
      }`}
    >
      <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-blue-500">
            <FileSpreadsheet size={12} /> Academic Grading & Marks ERP
          </div>
          <h2
            className={`text-xl sm:text-2xl font-black tracking-tight ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            Exam & Assessment Entry
          </h2>
          <p className={`mt-1.5 max-w-xl text-xs sm:text-sm leading-6 ${mutedText}`}>
            Switch between scheduled Formal Examinations and ongoing Continuous Assessment activities
            with role-aware controls and status tracking.
          </p>
        </div>

        {/* Mode Switcher (Blue vs Green) */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-2xl border p-1.5 sm:min-w-[340px] ${
            darkMode
              ? "border-slate-700/80 bg-slate-950/50"
              : "border-slate-200 bg-white/90"
          }`}
          role="tablist"
          aria-label="Assessment mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={entrySubTab === "formal"}
            onClick={() => setEntrySubTab("formal")}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all cursor-pointer ${
              entrySubTab === "formal"
                ? darkMode
                  ? "bg-blue-600/20 border border-blue-400/50 text-white shadow-sm"
                  : "bg-blue-600 text-white shadow-sm"
                : darkMode
                ? "text-slate-300 hover:bg-slate-800/70 border border-transparent"
                : "text-slate-700 hover:bg-slate-100 border border-transparent"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                entrySubTab === "formal"
                  ? "bg-blue-600 text-white"
                  : darkMode
                  ? "bg-slate-800 text-blue-400"
                  : "bg-blue-50 text-blue-600"
              }`}
            >
              <FileSpreadsheet size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-extrabold">{t.formalExam}</span>
              <span
                className={`block text-[10px] ${
                  entrySubTab === "formal"
                    ? darkMode
                      ? "text-blue-200"
                      : "text-blue-100"
                    : mutedText
                }`}
              >
                Term / Final exams
              </span>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={entrySubTab === "continuous"}
            onClick={() => setEntrySubTab("continuous")}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all cursor-pointer ${
              entrySubTab === "continuous"
                ? darkMode
                  ? "bg-emerald-600/20 border border-emerald-400/50 text-white shadow-sm"
                  : "bg-emerald-600 text-white shadow-sm"
                : darkMode
                ? "text-slate-300 hover:bg-slate-800/70 border border-transparent"
                : "text-slate-700 hover:bg-slate-100 border border-transparent"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                entrySubTab === "continuous"
                  ? "bg-emerald-600 text-white"
                  : darkMode
                  ? "bg-slate-800 text-emerald-400"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <CheckCircle2 size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-extrabold">{t.continuousAssessment}</span>
              <span
                className={`block text-[10px] ${
                  entrySubTab === "continuous"
                    ? darkMode
                      ? "text-emerald-200"
                      : "text-emerald-100"
                    : mutedText
                }`}
              >
                Classwork & quizzes
              </span>
            </span>
          </button>
        </div>
      </div>
    </section>

{/* ==================== 1. FORMAL EXAM MODULE (BLUE) ==================== */}
{entrySubTab === "formal" && (
  <section
    className={`${cardClassName} w-full min-w-0 max-w-full space-y-4 sm:space-y-5 overflow-hidden border-t-4 ${darkMode ? "border-t-blue-500" : "border-t-blue-600"} animate-[caFadeIn_220ms_ease-out]`}
    role="tabpanel"
    aria-label="Formal Examination"
  >
    <div className="w-full min-w-0">
      <FormalExamEntryModule.FormalExamEntry mode="entry" />
    </div>
  </section>
)}

    {/* ==================== 2. CONTINUOUS ASSESSMENT MODULE (GREEN) ==================== */}
    {entrySubTab === "continuous" &&
      (() => {
        const ownedCaRows = caRows.filter((a: any) =>
          isTeacher ? a.created_by === user?.id : true
        );
        const caGradeOptions = [
          ...new Set<string>(
            ownedCaRows
              .map((a: any) => String(a.classes?.grade || "").trim())
              .filter(Boolean)
          ),
        ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
        const caAssessmentOptions = [
          ...new Map(
            ownedCaRows
              .filter((a: any) => a.component_id)
              .map((a: any) => [
                a.component_id,
                {
                  id: a.component_id,
                  name: a.assessment_components?.component_name || "Assessment",
                },
              ])
          ).values(),
        ];
        const caBranchOptions = [
          ...new Map(
            ownedCaRows
              .filter((a: any) => a.classes?.school_branch_id)
              .map((a: any) => {
                const id = String(a.classes.school_branch_id);
                const branch = a.classes?.school_branches ?? a.classes?.school_branch ?? null;
                return [id, { id, name: branch?.branch_name || "Branch" }];
              })
          ).values(),
        ];
        const caSelectionReady =
          Boolean(caAssessmentFilter) &&
          caGradeFilter !== "all" &&
          Boolean(caSelectedSectionId) &&
          (!isTeacher || caFiltersApplied);
        const visibleCaRows = (caSelectionReady ? ownedCaRows : [])
          .filter(
            (a: any) =>
              (caSemesterFilter === "all" || String(a.semester || a.assessment_semester || "") === caSemesterFilter) &&
              (caBranchFilter === "all" || String(a.classes?.school_branch_id || "") === caBranchFilter) &&
              String(a.classes?.grade || "").trim() === caGradeFilter &&
              String(a.class_id || a.classes?.id || "") === caSelectedSectionId &&
              a.component_id === caAssessmentFilter &&
              (!caSearchTerm.trim() ||
                [
                  a.activity_name,
                  a.classes?.class_name,
                  a.classes?.section,
                  a.subjects?.subject_name,
                  a.assessment_components?.component_name,
                ].some((value: any) =>
                  String(value || "")
                    .toLowerCase()
                    .includes(caSearchTerm.trim().toLowerCase())
                ))
          )
          .sort((a: any, b: any) => {
            const nameCompare = String(a.activity_name || "").localeCompare(
              String(b.activity_name || ""),
              undefined,
              { numeric: true, sensitivity: "base" }
            );
            return caSortOrder === "name-desc"
              ? -nameCompare
              : caSortOrder === "date-asc"
              ? String(a.activity_date || "").localeCompare(String(b.activity_date || ""))
              : caSortOrder === "date-desc"
              ? String(b.activity_date || "").localeCompare(String(a.activity_date || ""))
              : nameCompare;
          });

        const draftCount = visibleCaRows.filter((a: any) => a.status === "draft").length;
        const submittedCaRows = visibleCaRows.filter((a: any) => a.status === "submitted");
        const approvedCount = visibleCaRows.filter((a: any) => a.status === "approved").length;
        const rejectedCount = visibleCaRows.filter((a: any) => a.status === "rejected").length;
        const allSubmittedSelected =
          submittedCaRows.length > 0 &&
          submittedCaRows.every((a: any) => caSelectedIds.includes(a.id));
        const selectedSubmittedCount = caSelectedIds.filter((id) =>
          submittedCaRows.some((a: any) => a.id === id)
        ).length;

        const getStatusBadge = (status: string) =>
          status === "approved"
            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
            : status === "rejected"
            ? "bg-rose-500/15 text-rose-400 border border-rose-500/25"
            : status === "submitted"
            ? "bg-amber-500/15 text-amber-400 border border-amber-500/25"
            : "bg-slate-500/15 text-slate-400 border border-slate-500/25";

        const getStatusLabel = (status: string) =>
          status === "approved"
            ? caT.approvedStatus
            : status === "rejected"
            ? caT.rejectedStatus
            : status === "submitted"
            ? caT.submittedStatus
            : caT.draftStatus;

        return (
          <section
            className={`${cardClassName} w-full min-w-0 max-w-full overflow-hidden space-y-4 sm:space-y-5 border-t-4 ${
              darkMode ? "border-t-emerald-500" : "border-t-emerald-600"
            }`}
          >
            {/* Unified Module Header (la mid ah Formal Exam Header) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-500/15">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
                    darkMode
                      ? "bg-emerald-500/15 border-emerald-400/25 text-emerald-400"
                      : "bg-emerald-50 border-emerald-200 text-emerald-600"
                  }`}
                >
                  <CheckCircle2 size={18} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black tracking-tight">{caT.title}</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      darkMode
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    Gradebook Activities
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  className={`hidden sm:flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-semibold ${
                    darkMode
                      ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-200"
                      : "border-emerald-100 bg-emerald-50/80 text-emerald-800"
                  }`}
                >
                  <span>Total: {visibleCaRows.length}</span>
                  <span className="opacity-40">·</span>
                  <span>Draft: {draftCount}</span>
                  <span className="opacity-40">·</span>
                  <span>Submitted: {submittedCaRows.length}</span>
                  <span className="opacity-40">·</span>
                  <span>Approved: {approvedCount}</span>
                  <span className="opacity-40">·</span>
                  <span>Rejected: {rejectedCount}</span>
                </div>

                {isTeacher && (
                  <button
                    type="button"
                    onClick={() => openCaForm()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                  >
                    <PlusCircle size={14} />
                    {caT.newActivity}
                  </button>
                )}
              </div>
            </div>

            {/* SECTION 2: Search filters and class-section tabs */}
            <div className={`rounded-2xl border p-3 sm:p-4 space-y-4 ${darkMode ? "border-slate-800 bg-slate-950/25" : "border-slate-200 bg-slate-50/60"}`}>
            {/* Filter Toolbar */}
            <div
              className={`rounded-2xl border p-3.5 sm:p-4 space-y-3.5 ${
                darkMode
                  ? "border-slate-800 bg-slate-900/45"
                  : "border-slate-200/80 bg-slate-50/70"
              }`}
            >
              <div className={`grid grid-cols-1 sm:grid-cols-2 ${isOwner ? "xl:grid-cols-4" : "xl:grid-cols-3"} gap-3`}>
                <Field label="Semester">
                  <select value={caSemesterFilter} onChange={(e) => { setCaSemesterFilter(e.target.value); setCaSelectedSectionId(""); setCaFiltersApplied(false); }} className={inp}>
                    <option value="all">All semesters</option>
                    {[...new Set(ownedCaRows.map((a: any) => String(a.semester || a.assessment_semester || "")).filter(Boolean))].sort().map((sem: string) => (
                      <option key={sem} value={sem}>{/^\\d+$/.test(sem) ? `Semester ${sem}` : sem}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Continuous Assessment">
                  <select value={caAssessmentFilter} onChange={(e) => { setCaAssessmentFilter(e.target.value); setCaSelectedSectionId(""); setCaFiltersApplied(false); }} className={inp}>
                    <option value="">Select assessment</option>
                    {caAssessmentOptions.map((item: any) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </Field>
                {isOwner && (
                  <Field label="Branch">
                    <select value={caBranchFilter} onChange={(e) => { setCaBranchFilter(e.target.value); setCaGradeFilter("all"); setCaSelectedSectionId(""); setCaFiltersApplied(false); }} className={inp}>
                      <option value="all">All branches</option>
                      {caBranchOptions.map((branch: any) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                    </select>
                  </Field>
                )}
                <Field label={caT.gradeFilter}>
                  <select value={caGradeFilter} onChange={(e) => { setCaGradeFilter(e.target.value); setCaSelectedSectionId(""); setCaFiltersApplied(false); }} className={inp}>
                    <option value="all">{caT.allGrades}</option>
                    {caGradeOptions.map((grade: string) => <option key={grade} value={grade}>{grade}</option>)}
                  </select>
                </Field>

              </div>
              {isTeacher && (
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCaSemesterFilter("all");
                      setCaAssessmentFilter("");
                      setCaBranchFilter("all");
                      setCaGradeFilter("all");
                      setCaSelectedSectionId("");
                      setCaSearchTerm("");
                      setCaFiltersApplied(false);
                      setCaSelectedIds([]);
                    }}
                    className={`rounded-xl border px-4 py-2 text-xs font-bold ${darkMode ? "border-slate-700 text-slate-300 hover:bg-slate-800" : "border-slate-300 text-slate-600 hover:bg-slate-100"}`}
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaFiltersApplied(Boolean(caAssessmentFilter))}
                    disabled={!caAssessmentFilter}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Search
                  </button>
                </div>
              )}
            </div>

            {/* Continuous Assessment class / section tabs */}
            {caAssessmentFilter && caGradeFilter !== "all" && (
              <div
                className={`rounded-2xl border p-3 sm:p-4 space-y-3 animate-[caFadeIn_220ms_ease-out] ${
                  darkMode ? "border-slate-800 bg-slate-900/35" : "border-slate-200 bg-white"
                }`}
                role="group"
                aria-label="Continuous Assessment sections"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold">Select section</p>
                    <p className={`text-xs ${mutedText}`}>Choose a class section to display its assessment marks.</p>
                  </div>
                  <span className={`text-[11px] ${mutedText}`}>{caRegisterSections.length} section(s)</span>
                </div>
                <div className={`flex flex-wrap gap-2 border-b pb-2 ${darkMode ? "border-slate-700" : "border-slate-200"}`}>
                  {caRegisterSections.map((section: any) => {
                    const active = caSelectedSectionId === section.id;
                    const published = section.status === "published";
                    const statusText = published ? "Published" : section.status === "submitted" ? "Pending" : section.status === "rejected" ? "Rejected" : "Draft";
                    return (
                      <button
                        key={section.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setCaSelectedSectionId(section.id)}
                        className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-t-xl border-b-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-200 ${
                          active
                            ? "border-emerald-500 bg-emerald-600/10 text-emerald-400"
                            : darkMode
                            ? "border-transparent text-slate-300 hover:bg-slate-800"
                            : "border-transparent text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {section.class_name}
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          published
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                            : section.status === "submitted"
                            ? "border-amber-500/25 bg-amber-500/10 text-amber-400"
                            : section.status === "rejected"
                            ? "border-rose-500/25 bg-rose-500/10 text-rose-400"
                            : darkMode
                            ? "border-slate-700 bg-slate-800 text-slate-400"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}>
                          {statusText}
                        </span>
                      </button>
                    );
                  })}
                  {!caRegisterSections.length && (
                    <span className={`py-2 text-xs ${mutedText}`}>No sections found for this grade and assessment.</span>
                  )}
                </div>
              </div>
            )}

            </div>{/* end SECTION 2: Search filters and class-section tabs */}

            {/* SECTION 3: Student marks table workspace — render only after all required filters are selected */}
            {caSelectionReady && (
            <div className={`rounded-2xl border p-3 sm:p-4 sm:p-5 space-y-4 min-w-0 ${darkMode ? "border-slate-800 bg-slate-950/35" : "border-slate-200 bg-white/70"}`}>
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between border-b border-slate-500/15 pb-3">
                <div className="min-w-0">
                  <h4 className="text-sm sm:text-base font-black tracking-tight">Student Marks Entry</h4>
                  <p className={`mt-0.5 text-xs ${mutedText}`}>
                    {caRegisterSections.find((section: any) => section.id === caSelectedSectionId)?.class_name || "Select a section"} · Continuous Assessment
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-[minmax(180px,1fr)_auto] gap-2 w-full xl:w-auto">
                  <div className="relative min-w-0">
                    <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
                    <input
                      value={caSearchTerm}
                      onChange={(e) => setCaSearchTerm(e.target.value)}
                      placeholder="Search by name / activity"
                      className={`${inp} w-full pl-9`}
                      aria-label="Search by name or activity"
                    />
                  </div>
                  <select
                    value={caSortOrder}
                    onChange={(e) => setCaSortOrder(e.target.value)}
                    className={`${inp} min-w-[145px]`}
                    aria-label="Sort assessment records"
                  >
                    <option value="name-asc">Name A–Z</option>
                    <option value="name-desc">Name Z–A</option>
                    <option value="date-desc">Newest first</option>
                    <option value="date-asc">Oldest first</option>
                  </select>
                </div>
              </div>

            {/* Offline Alert */}
            {!isNetworkOnline() && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-400 flex items-center gap-2">
                <AlertTriangle size={15} className="shrink-0" />
                <span>{caT.offlineCache}</span>
              </div>
            )}

            {/* Bulk Approval Toolbar */}
            {canManageExams && submittedCaRows.length > 0 && (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                  darkMode
                    ? "border-emerald-500/25 bg-emerald-500/10"
                    : "border-emerald-200 bg-emerald-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allSubmittedSelected}
                      onChange={(e) =>
                        setCaSelectedIds(
                          e.target.checked ? submittedCaRows.map((a: any) => a.id) : []
                        )
                      }
                      className="h-4 w-4 rounded accent-emerald-600 cursor-pointer"
                    />
                    {caT.selectAll}
                  </label>
                  <span className={`text-xs font-medium ${mutedText}`}>
                    {selectedSubmittedCount} {caT.selected}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={caSaving || selectedSubmittedCount === 0}
                  onClick={bulkApproveCaActivities}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 transition cursor-pointer"
                >
                  {caSaving ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      {caT.processing}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={13} />
                      {caT.approveSelected} ({selectedSubmittedCount})
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Activities List / Gradebook Table */}
            {caLoading ? (
              <div className="py-12 text-center">
                <Loader2 className="animate-spin inline text-emerald-500" />
              </div>
            ) : !caSelectionReady ? (
              <div className={`rounded-2xl border border-dashed py-10 px-4 text-center text-xs ${darkMode ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"}`}>
                {isTeacher
                  ? "Choose semester, continuous assessment, and class filters, then press Search to load records."
                  : "Select a continuous assessment to display its records."}
              </div>
            ) : visibleCaRows.length === 0 ? (
              <div
                className={`rounded-2xl border border-dashed py-10 px-4 text-center text-xs ${
                  darkMode ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"
                }`}
              >
                {caT.empty}
              </div>
            ) : (
              <div className="w-full min-w-0 space-y-4 animate-[caFadeIn_240ms_ease-out]">
                {/* Mobile Cards */}
                <div className="lg:hidden space-y-3 animate-[caFadeIn_220ms_ease-out]">
                  {visibleCaRows.map((a: any) => {
                    const selected = caSelectedIds.includes(a.id);
                    const isApprovedRow = String(a.status || "").toLowerCase() === "approved";
                    const canEditMark = !isApprovedRow && (!isTeacher || a.created_by === user?.id);

                    return (
                      <article
                        key={`mobile-${a.id}`}
                        className={`rounded-2xl border p-3.5 space-y-3 ${
                          darkMode
                            ? "border-slate-800 bg-slate-900/55"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-extrabold text-sm break-words">{a.activity_name}</p>
                            <p className={`text-xs mt-0.5 ${mutedText}`}>
                              {a.assessment_components?.component_name || "—"} ·{" "}
                              {a.classes?.class_name || a.classes?.section || "—"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(
                                a.status
                              )}`}
                            >
                              {getStatusLabel(a.status)}
                            </span>
                            {canManageExams && (
                              <input
                                type="checkbox"
                                aria-label={`${caT.select} ${a.activity_name}`}
                                disabled={a.status !== "submitted" || caSaving}
                                checked={selected}
                                onChange={(e) =>
                                  setCaSelectedIds((current) =>
                                    e.target.checked
                                      ? [...current.filter((id) => id !== a.id), a.id]
                                      : current.filter((id) => id !== a.id)
                                  )
                                }
                                className="h-4 w-4 rounded accent-emerald-600 cursor-pointer"
                              />
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 text-xs items-end pt-1">
                          <div>
                            <span className={`block text-[10px] ${mutedText}`}>{caT.subject}</span>
                            <strong className="font-semibold">
                              {a.subjects?.subject_name || "—"}
                            </strong>
                          </div>
                          <div>
                            <span className={`block text-[10px] ${mutedText}`}>
                              {caT.semester} · {caT.max}: {a.max_marks}
                            </span>
                            <strong className="font-semibold">Sem {a.semester}</strong>
                          </div>
                          <div className="col-span-2">
                            <label className={`block text-[10px] font-semibold mb-1 ${mutedText}`}>
                              {caT.marks} / {a.max_marks}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={a.max_marks}
                              step="0.01"
                              disabled={!canEditMark || caSaving}
                              value={caInlineMarks[a.id] ?? ""}
                              onChange={(e) =>
                                setCaInlineMarks((prev) => ({
                                  ...prev,
                                  [a.id]: e.target.value,
                                }))
                              }
                              placeholder="—"
                              className={`${inp} w-full max-w-[150px] tabular-nums ${
                                !canEditMark
                                  ? "opacity-60 cursor-not-allowed"
                                  : "border-emerald-500/40"
                              }`}
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-3 border-t border-slate-500/15 pt-2.5 text-xs">
                          <button
                            type="button"
                            onClick={() => openCaPreview(a)}
                            className="inline-flex items-center gap-1 text-sky-500 hover:text-sky-400 font-bold cursor-pointer"
                          >
                            <Eye size={13} />
                            {caT.preview}
                          </button>
                          {canManageExams && a.status !== "draft" && (
                            <button
                              type="button"
                              disabled={caSaving}
                              onClick={() => reopenCaActivityForEdit(a)}
                              className="inline-flex items-center gap-1 text-amber-500 hover:text-amber-400 font-bold disabled:opacity-40 cursor-pointer"
                            >
                              <Edit3 size={13} />
                              {caT.openToEdit}
                            </button>
                          )}
                          {canManageExams && a.status === "submitted" && (
                            <>
                              <button
                                type="button"
                                disabled={caSaving}
                                onClick={() => reviewCaActivity(a.id, "approved")}
                                className="text-emerald-500 hover:text-emerald-400 font-bold disabled:opacity-40 cursor-pointer"
                              >
                                {caT.approve}
                              </button>
                              <button
                                type="button"
                                disabled={caSaving}
                                onClick={() => reviewCaActivity(a.id, "rejected")}
                                className="text-rose-500 hover:text-rose-400 font-bold disabled:opacity-40 cursor-pointer"
                              >
                                {caT.reject}
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Desktop Gradebook Table */}
                <div
                  className={`hidden lg:block w-full min-w-0 overflow-x-auto rounded-2xl border animate-[caFadeIn_220ms_ease-out] ${
                    darkMode ? "border-slate-800 bg-slate-900/35" : "border-slate-200 bg-white"
                  }`}
                >
                  <table className="w-full min-w-[900px] table-fixed text-[11px] leading-4">
                    <thead>
                      <tr
                        className={`text-left border-b text-[11px] font-bold uppercase tracking-wider ${
                          darkMode
                            ? "bg-slate-900/80 border-slate-800 text-slate-400"
                            : "bg-slate-50 border-slate-200 text-slate-500"
                        }`}
                      >
                        {canManageExams && <th className="py-3 px-3 w-10">{caT.select}</th>}
                        <th className="py-3 px-2.5 w-[14%]">{caT.activity}</th>
                        <th className="py-3 px-2.5 w-[11%]">{caT.component}</th>
                        <th className="py-3 px-2.5 w-[9%]">{caT.class}</th>
                        <th className="py-3 px-2.5 w-[10%]">{caT.subject}</th>
                        <th className="py-3 px-2.5 w-[7%]">{caT.semester}</th>
                        <th className="py-3 px-2.5 w-[11%]">{caT.marks}</th>
                        <th className="py-3 px-2.5 w-[7%]">{caT.max}</th>
                        <th className="py-3 px-2.5 w-[10%]">{caT.status}</th>
                        <th className="py-3 px-2.5 w-[21%]">{caT.action}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCaRows.map((a: any) => {
                        const selected = caSelectedIds.includes(a.id);
                        const isApprovedRow = String(a.status || "").toLowerCase() === "approved";
                        const canEditMark = !isApprovedRow && (!isTeacher || a.created_by === user?.id);

                        return (
                          <tr
                            key={a.id}
                            className={`border-b last:border-b-0 transition-all duration-200 hover:translate-y-[-1px] ${
                              darkMode
                                ? "border-slate-800/80 hover:bg-emerald-500/5"
                                : "border-slate-100 hover:bg-emerald-50/50"
                            } ${selected ? (darkMode ? "bg-emerald-500/10" : "bg-emerald-50/80") : ""}`}
                          >
                            {canManageExams && (
                              <td className="py-2.5 px-3">
                                <input
                                  type="checkbox"
                                  aria-label={`${caT.select} ${a.activity_name}`}
                                  disabled={a.status !== "submitted" || caSaving}
                                  checked={selected}
                                  onChange={(e) =>
                                    setCaSelectedIds((current) =>
                                      e.target.checked
                                        ? [...current.filter((id) => id !== a.id), a.id]
                                        : current.filter((id) => id !== a.id)
                                    )
                                  }
                                  className="h-4 w-4 rounded accent-emerald-600 cursor-pointer"
                                />
                              </td>
                            )}
                            <td className="py-2.5 px-2.5 font-bold break-words">
                              {a.activity_name}
                            </td>
                            <td className="py-2.5 px-2.5 break-words">
                              {a.assessment_components?.component_name || "—"}
                            </td>
                            <td className="py-2.5 px-2.5 break-words">
                              {a.classes?.class_name || "—"}
                            </td>
                            <td className="py-2.5 px-2.5 break-words">
                              {a.subjects?.subject_name || "—"}
                            </td>
                            <td className="py-2.5 px-2.5 tabular-nums">{a.semester}</td>
                            <td className="py-2.5 px-2.5">
                              <input
                                type="number"
                                min={0}
                                max={a.max_marks}
                                step="0.01"
                                disabled={!canEditMark || caSaving}
                                value={caInlineMarks[a.id] ?? ""}
                                onChange={(e) =>
                                  setCaInlineMarks((prev) => ({
                                    ...prev,
                                    [a.id]: e.target.value,
                                  }))
                                }
                                placeholder="—"
                                className={`${inp} w-24 h-8 text-xs tabular-nums ${
                                  !canEditMark
                                    ? "opacity-60 cursor-not-allowed"
                                    : "border-emerald-500/40"
                                }`}
                              />
                            </td>
                            <td className="py-2.5 px-2.5 font-semibold tabular-nums">
                              {a.max_marks}
                            </td>
                            <td className="py-2.5 px-2.5">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(
                                  a.status
                                )}`}
                              >
                                {getStatusLabel(a.status)}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <div className="flex flex-wrap gap-2 items-center">
                                <button
                                  type="button"
                                  onClick={() => openCaPreview(a)}
                                  className="inline-flex items-center gap-1 text-sky-500 hover:text-sky-400 font-bold transition-colors cursor-pointer"
                                >
                                  <Eye size={13} />
                                  {caT.preview}
                                </button>
                                {canManageExams && a.status !== "draft" && (
                                  <button
                                    type="button"
                                    disabled={caSaving}
                                    onClick={() => reopenCaActivityForEdit(a)}
                                    className="inline-flex items-center gap-1 text-amber-500 hover:text-amber-400 font-bold disabled:opacity-40 transition cursor-pointer"
                                  >
                                    <Edit3 size={13} />
                                    {caT.openToEdit}
                                  </button>
                                )}
                                {canManageExams && a.status === "submitted" && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={caSaving}
                                      onClick={() => reviewCaActivity(a.id, "approved")}
                                      className="text-emerald-500 hover:text-emerald-400 font-bold disabled:opacity-40 transition cursor-pointer"
                                    >
                                      {caT.approve}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={caSaving}
                                      onClick={() => reviewCaActivity(a.id, "rejected")}
                                      className="text-rose-500 hover:text-rose-400 font-bold disabled:opacity-40 transition cursor-pointer"
                                    >
                                      {caT.reject}
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Teacher Save / Submit Toolbar */}
            {isTeacher && visibleCaRows.length > 0 && (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                  darkMode
                    ? "border-slate-800 bg-slate-900/50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <span className={`text-xs ${mutedText}`}>
                  Save as draft while grading or submit to academic management for approval.
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={caSaving}
                    onClick={() => handleSaveInlineTableMarks(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-600 hover:bg-slate-500 text-white text-xs font-bold disabled:opacity-50 transition cursor-pointer"
                  >
                    {caSaving && <Loader2 size={13} className="animate-spin" />}
                    {caT.saveDraft}
                  </button>
                  <button
                    type="button"
                    disabled={caSaving}
                    onClick={() => handleSaveInlineTableMarks(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 transition cursor-pointer"
                  >
                    {caSaving && <Loader2 size={13} className="animate-spin" />}
                    {caT.submitManager}
                  </button>
                </div>
              </div>
            )}

            {/* Manager Review Note */}
            {canManageExams && (
              <div
                className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center gap-3 ${
                  darkMode
                    ? "border-slate-800 bg-slate-900/40"
                    : "border-slate-200 bg-slate-50/80"
                }`}
              >
                <input
                  value={caReviewNote}
                  onChange={(e) => setCaReviewNote(e.target.value)}
                  placeholder={caT.reviewNote}
                  className={`${inp} sm:max-w-md`}
                />
                <span className={`text-[11px] ${mutedText}`}>{caT.reviewNoteHint}</span>
              </div>
            )}
            </div>
            )}{/* end SECTION 3: hidden until semester/assessment/grade/section selection is ready */}
          </section>
        );
      })()}
  </div>
)}

       {caFormOpen && createPortal(
  <div className="ca-motion page-modal-backdrop fixed top-0 right-0 bottom-0 left-0 md:left-64 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
    <div
      className={`ca-motion page-modal-panel relative w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-3xl shadow-2xl border ${
        darkMode
          ? "bg-[#0B1120] border-blue-500/25 text-slate-100 shadow-blue-950/40"
          : "bg-white border-slate-200 text-slate-900 shadow-slate-900/15"
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${
          darkMode
            ? "bg-gradient-to-r from-[#0F172A] via-[#111D36] to-[#0F172A] border-slate-800/90"
            : "bg-gradient-to-r from-slate-50 via-blue-50/50 to-slate-50 border-slate-200"
        }`}
      >
        <div>
          <h3 className="text-base sm:text-lg font-bold tracking-tight">
            {caEditingId ? caT.editActivity : caT.createActivity}
          </h3>
          <p className={`text-xs mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            {caT.formSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCaFormOpen(false)}
          className={`p-2 rounded-xl transition cursor-pointer ${
            darkMode
              ? "text-slate-400 hover:text-white hover:bg-slate-800"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <X size={20} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {(() => {
          const styledInput = `w-full h-10 px-3.5 rounded-xl text-xs sm:text-sm font-medium border outline-none transition-all ${
            darkMode
              ? "bg-[#111A2E] border-slate-700/80 text-white placeholder:text-slate-500 hover:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
          }`;
          const styledSelect = `${styledInput} appearance-none pr-9 cursor-pointer bg-no-repeat bg-[length:16px_16px] bg-[position:right_12px_center] ${
            darkMode
              ? "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")]"
              : "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")]"
          }`;
          const sectionBox = `rounded-2xl border p-4 sm:p-5 space-y-4 ${
            darkMode
              ? "bg-[#0F172A]/85 border-slate-800/90"
              : "bg-slate-50/75 border-slate-200/80"
          }`;

          return (
            <>
              {caFormReadOnly && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-400">
                  {caT.readOnlyDraft}
                </div>
              )}

              {/* 1. Assessment & Subject Setup */}
              <div className={sectionBox}>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-400">
                  Assessment & Subject Setup
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Field label={caT.structure}>
                    <select
                      className={styledSelect}
                      value={caStructureId}
                      disabled={!!caEditingId || caFormReadOnly}
                      onChange={(e) => {
                        setCaStructureId(e.target.value);
                        loadCaComponents(e.target.value);
                        setCaClassId("");
                        setCaGrade("");
                        setCaStudents([]);
                      }}
                    >
                      <option value="">{caT.chooseStructure}</option>
                      {caStructures.map((x: any) => (
                        <option key={x.id} value={x.id}>
                          {x.structure_name} (v{x.version})
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label={caT.component}>
                    <select
                      className={styledSelect}
                      value={caComponentId}
                      disabled={caFormReadOnly}
                      onChange={(e) => {
                        setCaComponentId(e.target.value);
                        const c = availableCaComponents.find((x: any) => x.id === e.target.value);
                        if (c) setCaMaxMarks(String(c.max_marks));
                      }}
                    >
                      <option value="">{caT.chooseComponent}</option>
                      {availableCaComponents.map((x: any) => (
                        <option key={x.id} value={x.id}>
                          {x.component_name} — {x.max_marks} ({x.frequency})
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label={caT.gradeFilter}>
                    <select
                      className={styledSelect}
                      value={caGrade}
                      disabled={!!caEditingId || caFormReadOnly}
                      onChange={(e) => {
                        setCaGrade(e.target.value);
                        setCaClassId("");
                        setCaStudents([]);
                        setCaScores({});
                        setCaScoreMeta({});
                      }}
                    >
                      <option value="">{caT.chooseGrade}</option>
                      {availableCaGrades.map((grade: string) => (
                        <option key={grade} value={grade}>
                          {grade}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label={caT.subject}>
                    <select
                      className={styledSelect}
                      value={caSubjectId}
                      disabled={!!caEditingId || caFormReadOnly}
                      onChange={(e) => setCaSubjectId(e.target.value)}
                    >
                      <option value="">{caT.chooseSubject}</option>
                      {(isTeacher
                        ? subjects.filter((x: any) =>
                            caAssignments.some((a: any) => a.class_id === caClassId && a.subject_id === x.id)
                          )
                        : subjects
                      ).map((x: any) => (
                        <option key={x.id} value={x.id}>
                          {x.subject_name}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>

              {/* 2. Activity Details */}
              <div className={sectionBox}>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  Activity Details
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Field label={caT.semester}>
                    <select
                      className={styledSelect}
                      value={caSemester}
                      disabled={caFormReadOnly}
                      onChange={(e) => setCaSemester(e.target.value)}
                    >
                      <option value="1">{caT.semesterOne}</option>
                      <option value="2">{caT.semesterTwo}</option>
                    </select>
                  </Field>

                  <Field label={caT.activityName}>
                    <input
                      className={styledInput}
                      disabled={caFormReadOnly}
                      value={caName}
                      onChange={(e) => setCaName(e.target.value)}
                      placeholder="Assignment 1 / Quiz 1"
                    />
                  </Field>

                  <Field label={caT.activityDate}>
                    <div className={caFormReadOnly ? "pointer-events-none opacity-60" : ""}>
                      <CalendarDatePicker
                        value={caDate}
                        calendarType={calendarType}
                        inputClass={styledInput}
                        dark={darkMode}
                        onChange={(date) => setCaDate(date)}
                      />
                    </div>
                  </Field>

                  <Field label={caT.activityMax}>
                    <input
                      type="number"
                      min="0.01"
                      max={availableCaComponents.find((x: any) => x.id === caComponentId)?.max_marks || 100}
                      disabled={caFormReadOnly}
                      className={styledInput}
                      value={caMaxMarks}
                      onChange={(e) => setCaMaxMarks(e.target.value)}
                    />
                  </Field>
                </div>
              </div>

              {/* 3. Section Selection */}
              <div className={sectionBox}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    {caT.sectionFilter}
                  </span>
                  <span className={`text-[11px] ${mutedText}`}>{caT.sectionTabsHint}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {caClassesForGrade.map((sectionClass: any) => (
                    <button
                      type="button"
                      key={sectionClass.id}
                      disabled={!!caEditingId || caFormReadOnly}
                      onClick={() => {
                        setCaClassId(sectionClass.id);
                        setCaScores({});
                        setCaScoreMeta({});
                      }}
                      className={`rounded-xl px-4 py-2 text-xs font-bold border transition-all duration-200 cursor-pointer disabled:opacity-50 ${
                        caClassId === sectionClass.id
                          ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20"
                          : darkMode
                          ? "border-slate-700/80 bg-[#111A2E] text-slate-300 hover:border-blue-500/50"
                          : "border-slate-200 bg-white text-slate-700 hover:border-blue-400"
                      }`}
                    >
                      {caSectionLabel(sectionClass)}
                    </button>
                  ))}
                  {!caGrade && <span className={`text-xs ${mutedText}`}>{caT.chooseGrade}</span>}
                  {caGrade && !caClassesForGrade.length && (
                    <span className={`text-xs ${mutedText}`}>{caT.noSections}</span>
                  )}
                </div>

                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    darkMode
                      ? "border-blue-500/20 bg-blue-500/5 text-blue-300"
                      : "border-blue-200 bg-blue-50 text-blue-700"
                  }`}
                >
                  {caT.creationOnlyHint ||
                    "Save the activity details first. Student marks are edited directly in the table."}
                </div>
              </div>
            </>
          );
        })()}
      </div>

      {/* Sticky Footer */}
      <div
        className={`flex flex-wrap justify-end gap-3 px-6 py-4 border-t shrink-0 ${
          darkMode ? "bg-[#0F172A] border-slate-800/90" : "bg-slate-50 border-slate-200"
        }`}
      >
        <button
          type="button"
          onClick={() => setCaFormOpen(false)}
          className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
            darkMode
              ? "border-slate-700 bg-[#111A2E] text-slate-300 hover:bg-slate-800"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          {caT.cancel}
        </button>

        {!caFormReadOnly && (
          <button
            type="button"
            disabled={caSaving}
            onClick={saveCaActivity}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold disabled:opacity-50 transition-all duration-200 cursor-pointer"
          >
            {caT.saveActivity || "Save Activity"}
          </button>
        )}
      </div>
    </div>
  </div>,
  document.body
)}
{caPreview && createPortal(
  <div className="ca-motion page-modal-backdrop fixed top-0 right-0 bottom-0 left-0 md:left-64 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
    <div
      className={`ca-motion page-modal-panel relative w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-3xl shadow-2xl border ${
        darkMode
          ? "bg-[#0B1120] border-blue-500/25 text-slate-100 shadow-blue-950/40"
          : "bg-white border-slate-200 text-slate-900 shadow-slate-900/15"
      }`}
    >
      {/* Header (la mid ah Exam Modal-ka) */}
      <div
        className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${
          darkMode
            ? "bg-gradient-to-r from-[#0F172A] via-[#111D36] to-[#0F172A] border-slate-800/90"
            : "bg-gradient-to-r from-slate-50 via-blue-50/50 to-slate-50 border-slate-200"
        }`}
      >
        <div>
          <h3 className="text-base sm:text-lg font-bold tracking-tight">
            {caT.previewTitle}
          </h3>
          <p className={`text-xs mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            {caPreview.activity_name} · {caPreview.assessment_components?.component_name || "—"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCaPreview(null)}
          className={`p-2 rounded-xl transition cursor-pointer ${
            darkMode
              ? "text-slate-400 hover:text-white hover:bg-slate-800"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <X size={20} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            [caT.class, caPreview.classes?.class_name || "—"],
            [caT.subject, caPreview.subjects?.subject_name || "—"],
            [caT.semester, String(caPreview.semester || "—")],
            [caT.max, String(caPreview.max_marks ?? "—")],
          ].map(([label, value]) => (
            <div
              key={label}
              className={`rounded-2xl border p-3.5 ${
                darkMode
                  ? "bg-[#0F172A]/85 border-slate-800/90"
                  : "bg-slate-50/75 border-slate-200/80"
              }`}
            >
              <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                {label}
              </p>
              <p className="font-bold text-sm mt-1">{value}</p>
            </div>
          ))}
        </div>

        {caPreviewLoading ? (
          <div className="py-12 text-center">
            <Loader2 className="inline animate-spin text-blue-500" />
          </div>
        ) : (
          <div
            className={`overflow-x-auto rounded-2xl border ${
              darkMode ? "border-slate-800/90 bg-[#0F172A]/50" : "border-slate-200 bg-white"
            }`}
          >
            <table className="w-full table-fixed text-xs leading-5">
              <thead>
                <tr className={`${darkMode ? "bg-[#0F172A] text-slate-300" : "bg-slate-100 text-slate-700"} text-left`}>
                  <th className="p-3 w-[8%]">#</th>
                  <th className="p-3 w-[34%] break-words">{caT.student}</th>
                  <th className="p-3 w-[20%] break-words">{caT.admissionNo}</th>
                  <th className="p-3 w-[20%] break-words">
                    {caT.marksOutOf} / {caPreview.max_marks}
                  </th>
                  <th className="p-3 w-[18%] break-words">{caT.status}</th>
                </tr>
              </thead>
              <tbody>
                {(caPreview.assessment_activity_scores || []).map((score: any, index: number) => {
                  const student = caPreviewStudents.find((x: any) => x.id === score.student_id);
                  const studentName = student
                    ? [student.first_name, student.second_name, student.last_name].filter(Boolean).join(" ")
                    : `Student ${String(score.student_id || "").slice(0, 8)}`;
                  const scoreStatus = score.is_absent
                    ? caT.absent
                    : score.is_excused
                    ? caT.excused
                    : score.marks == null
                    ? caT.noMarks
                    : "—";

                  return (
                    <tr
                      key={score.id || score.student_id || index}
                      className={`border-t ${darkMode ? "border-slate-800/80" : "border-slate-200/80"}`}
                    >
                      <td className="p-3 text-slate-400">{index + 1}</td>
                      <td className="p-3 font-semibold break-words">{studentName}</td>
                      <td className="p-3 break-words">{student?.admission_number || "—"}</td>
                      <td className="p-3 font-bold tabular-nums">
                        {score.marks == null
                          ? "—"
                          : Number(score.marks).toLocaleString("en-ET", { maximumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 break-words">{scoreStatus}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!(caPreview.assessment_activity_scores || []).length && (
              <p className={`py-8 text-center text-xs ${mutedText}`}>{caT.noMarks}</p>
            )}
          </div>
        )}
      </div>

      {/* Sticky Footer (la mid ah Exam Modal-ka) */}
      <div
        className={`flex justify-end gap-3 px-6 py-4 border-t shrink-0 ${
          darkMode ? "bg-[#0F172A] border-slate-800/90" : "bg-slate-50 border-slate-200"
        }`}
      >
        <button
          type="button"
          onClick={() => setCaPreview(null)}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition cursor-pointer"
        >
          {caT.close}
        </button>
      </div>
    </div>
  </div>,
  document.body
)}
          {/* ===================== MANAGER FILTERS ===================== */}
          {canManageExams && ["exams", "groups", "papers", "invigilators", "deadlines", "reports", "continuous", "setup"].includes(tab) && (
            <div className={`${cardClassName} space-y-3`}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2 text-blue-400"><Filter size={16} /> {t.filtersTitle}</h3>
                <button
                  onClick={() => { setFYear("all"); setFTerm("all"); setFGrade("all"); setFSubject("all"); setFTeacher("all"); setSearchTerm(""); }}
                  className={`text-xs underline cursor-pointer ${mutedText}`}
                >
                  {t.reset}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border md:col-span-1 ${darkMode ? "bg-[#1F2937] border-slate-700" : "bg-white border-slate-200"}`}>
                  <Search size={14} className="text-slate-400 shrink-0" />
                  <input
                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={t.searchPlaceholder}
                    className="w-full bg-transparent outline-none text-xs"
                  />
                </div>
                <select value={fYear} onChange={(e) => setFYear(e.target.value)} className={inp}>
                  <option value="all">{t.academicYear}: {t.all}</option>
                  {yearsList.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <select value={fTerm} onChange={(e) => setFTerm(e.target.value)} className={inp}>
                  <option value="all">{t.term}: {t.all}</option>
                  {termsList.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <select value={fGrade} onChange={(e) => setFGrade(e.target.value)} className={inp}>
                  <option value="all">{t.grade}: {t.all}</option>
                  {gradesList.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <select value={fSubject} onChange={(e) => setFSubject(e.target.value)} className={inp}>
                  <option value="all">{t.subject}: {t.all}</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.subject_name}</option>)}
                </select>
                <select value={fTeacher} onChange={(e) => setFTeacher(e.target.value)} className={inp}>
                  <option value="all">{t.subjectTeacher}: {t.all}</option>
                  {teachers.map((x) => <option key={x.id} value={x.id}>{personName(x)}</option>)}
                </select>
              </div>
            </div>
          )}

          {/* ===================== MANAGER: SETUP TAB ===================== */}
          {(isOwner || isManager) && tab === "setup" && (
            <div className="space-y-5">
              <section className={cardClassName}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-lg font-black">{t.existingStructuresTitle}</h2>
                    <p className={`text-xs mt-1 ${mutedText}`}>{t.existingStructuresDesc}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={loadAssessmentSetup}
                      className="px-3.5 py-2 rounded-xl border border-slate-500/30 text-xs font-bold cursor-pointer"
                    >
                      {t.refresh}
                    </button>
                    <button
                      type="button"
                      onClick={openSetupAssessmentModal}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                    >
                      {t.setupAssessmentBtn}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div className={`rounded-xl p-3 border ${darkMode ? "border-slate-700 bg-slate-900/40" : "border-slate-200 bg-slate-50"}`}>
                    <p className={`text-[10px] uppercase ${mutedText}`}>{t.academicYear}</p>
                    <p className="text-sm font-bold mt-1">{schoolAcademicYear || t.notConfigured}</p>
                  </div>
                  <div className={`rounded-xl p-3 border ${darkMode ? "border-slate-700 bg-slate-900/40" : "border-slate-200 bg-slate-50"}`}>
                    <p className={`text-[10px] uppercase ${mutedText}`}>{t.calendarSystem}</p>
                    <p className="text-sm font-bold mt-1">{calendarType === "ethiopian" ? t.ethiopianCalendar : t.gregorianCalendar}</p>
                  </div>
                </div>

                {assessmentLoading ? (
                  <div className="py-8 text-center"><Loader2 className="inline animate-spin text-blue-500" /></div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-500/20">
                    <table className="w-full text-xs text-left">
                      <thead className={darkMode ? "bg-slate-800" : "bg-slate-100"}>
                        <tr>
                          <th className="p-3">{t.assessmentCol}</th>
                          <th className="p-3">{t.classesCol}</th>
                          <th className="p-3">{t.version}</th>
                          <th className="p-3">{t.status}</th>
                          <th className="p-3 text-right">{t.actions}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {assessmentStructures.map((row: any) => {
                          const names = (row._classIds || []).map((id: string) => {
                            const c = classes.find((x: any) => x.id === id);
                            return c ? (c.class_name || c.grade) + (c.section ? ` - ${c.section}` : "") : "";
                          }).filter(Boolean);
                          const statusTone = row.status === "active" ? "text-emerald-500" : row.status === "draft" ? "text-amber-500" : "text-slate-400";
                          return (
                            <tr key={row.id} className="border-t border-slate-500/10">
                              <td className="p-3 font-semibold">{row.structure_name || t.assessmentCol}</td>
                              <td className="p-3">{names.join(", ") || "—"}</td>
                              <td className="p-3">v{row.version}</td>
                              <td className={`p-3 font-bold capitalize ${statusTone}`}>{row.status}</td>
                              <td className="p-3 text-right whitespace-nowrap">
                                {row.status === "draft" ? (
                                  <button
                                    type="button"
                                    onClick={() => openAssessmentEditor(row)}
                                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold cursor-pointer"
                                  >
                                    {t.edit}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const { data, error } = await supabase.from("assessment_components")
                                        .select("component_name, component_code, max_marks, frequency")
                                        .eq("structure_id", row.id).order("sort_order");
                                      if (error) return flash("error", error.message);
                                      setAssessmentStructureName(row.structure_name || t.assessmentCol);
                                      setAssessmentComponents(data || []);
                                      setAssessmentClassIds(row._classIds || []);
                                      setEditingAssessmentId(null);
                                      setAssessmentViewOnly(true);
                                      setAssessmentModalOpen(true);
                                    }}
                                    className="px-3 py-1.5 rounded-lg border border-slate-500/30 font-bold cursor-pointer"
                                  >
                                    {t.view}
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                        {!assessmentStructures.length && (
                          <tr><td colSpan={5} className={`p-8 text-center ${mutedText}`}>{t.noStructuresFound}</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ===================== ASSESSMENT SETUP MODAL ===================== */}
          {assessmentModalOpen &&
            (isOwner || isManager) &&
            createPortal(
              <div className="page-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
                <div
                  className={`page-modal-panel relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl border ${
                    darkMode
                      ? "bg-[#111827] border-blue-500/30 text-white"
                      : "bg-white border-slate-200 text-slate-900"
                  }`}
                >
                  <div
                    className={`flex items-center justify-between mb-4 pb-3 border-b ${
                      darkMode ? "border-slate-800" : "border-slate-200"
                    }`}
                  >
                    <div>
                      <h3 className="text-lg font-bold">
                        {editingAssessmentId ? t.editAssessmentTitle : t.createAssessmentTitle}
                      </h3>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        {t.assessmentHint}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={assessmentSaving}
                      onClick={() => {
                        setAssessmentModalOpen(false);
                        setEditingAssessmentId(null);
                      }}
                      className="text-slate-400 hover:text-white cursor-pointer disabled:opacity-40"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <Field label={t.academicYear}>
                        <input
                          readOnly
                          value={schoolAcademicYear || t.notConfigured}
                          className={`${inp} ${
                            darkMode
                              ? "opacity-80 cursor-not-allowed"
                              : "bg-slate-50 cursor-not-allowed"
                          }`}
                        />
                      </Field>

                      <Field label={t.calendarSystem}>
                        <input
                          readOnly
                          value={calendarType === "ethiopian" ? t.ethiopianCalendar : t.gregorianCalendar}
                          className={`${inp} ${
                            darkMode
                              ? "opacity-80 cursor-not-allowed"
                              : "bg-slate-50 cursor-not-allowed"
                          }`}
                        />
                      </Field>

                      <Field label={t.structureName}>
                        <input
                          value={assessmentStructureName}
                          readOnly={assessmentViewOnly}
                          onChange={(e) => setAssessmentStructureName(e.target.value)}
                          className={inp}
                          placeholder="Default Assessment"
                        />
                      </Field>
                    </div>

                    <Field label={t.classesSelectHint}>
                      <div
                        className={`max-h-36 overflow-y-auto rounded-xl border p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                          darkMode
                            ? "border-slate-700 bg-slate-900/50"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        {Array.from(new Set(
                          classes
                            .filter((c: any) => !isManager || c.school_branch_id === branchId)
                            .map((c: any) => String(c.grade || "").trim())
                            .filter(Boolean)
                        )).sort().map((gradeName) => {
                          const gradeClasses = classes.filter((c: any) =>
                            String(c.grade || "").trim() === gradeName &&
                            (!isManager || c.school_branch_id === branchId)
                          );
                          const gradeClassIds = gradeClasses.map((c: any) => c.id);
                          const isGradeSelected = gradeClassIds.length > 0 &&
                            gradeClassIds.every((id: string) => assessmentClassIds.includes(id));

                          return (
                            <label
                              key={gradeName}
                              className="flex items-center gap-2 text-xs cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={isGradeSelected}
                                disabled={!!editingAssessmentId || assessmentViewOnly}
                                onChange={(e) =>
                                  setAssessmentClassIds((old) =>
                                    e.target.checked
                                      ? Array.from(new Set([...old, ...gradeClassIds]))
                                      : old.filter((id) => !gradeClassIds.includes(id))
                                  )
                                }
                                className="accent-blue-600 rounded"
                              />
                              <span>
                                <span className="font-semibold">{gradeName}</span>
                                <span className="ml-1 text-slate-400">
                                  ({gradeClasses.length} {gradeClasses.length === 1 ? "section" : "sections"})
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </Field>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-sm font-bold">{t.assessmentComponents}</span>

                      <span
                        className={`text-sm font-extrabold ${
                          assessmentTotal === 100
                            ? "text-emerald-500"
                            : "text-rose-500"
                        }`}
                      >
                        Total: {assessmentTotal}/100
                      </span>
                    </div>

                    <div
                      className={`overflow-x-auto rounded-xl border ${
                        darkMode ? "border-slate-700/80" : "border-slate-200"
                      }`}
                    >
                      <table className="w-full text-xs">
                        <thead
                          className={
                            darkMode
                              ? "bg-slate-800 text-slate-200"
                              : "bg-slate-100 text-slate-700"
                          }
                        >
                          <tr>
                            <th className="p-3 text-left font-bold">{t.component}</th>
                            <th className="p-3 text-left font-bold">{t.code}</th>
                            <th className="p-3 text-left font-bold">{t.maxMarksShort}</th>
                            <th className="p-3 text-left font-bold">{t.frequency}</th>
                            <th className="p-3 text-center font-bold">{t.actions}</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-500/10">
                          {assessmentComponents.map((component: any, index: number) => (
                            <tr
                              key={component.id || index}
                              className={
                                darkMode ? "hover:bg-slate-800/40" : "hover:bg-slate-50"
                              }
                            >
                              <td className="p-2">
                                <input
                                  value={component.component_name || ""}
                                  readOnly={assessmentViewOnly}
                                  onChange={(e) =>
                                    setAssessmentComponents((old) =>
                                      old.map((x, i) =>
                                        i === index
                                          ? { ...x, component_name: e.target.value }
                                          : x
                                      )
                                    )
                                  }
                                  className={inp}
                                  placeholder="Mid Exam"
                                />
                              </td>

                              <td className="p-2">
                                <input
                                  value={component.component_code || ""}
                                  readOnly={assessmentViewOnly}
                                  onChange={(e) =>
                                    setAssessmentComponents((old) =>
                                      old.map((x, i) =>
                                        i === index
                                          ? { ...x, component_code: e.target.value }
                                          : x
                                      )
                                    )
                                  }
                                  className={inp}
                                  placeholder="MID"
                                />
                              </td>

                              <td className="p-2">
                                <input
                                  type="number"
                                  min="0.01"
                                  step="0.01"
                                  value={component.max_marks}
                                  readOnly={assessmentViewOnly}
                                  onChange={(e) =>
                                    setAssessmentComponents((old) =>
                                      old.map((x, i) =>
                                        i === index
                                          ? { ...x, max_marks: e.target.value }
                                          : x
                                      )
                                    )
                                  }
                                  className={`${inp} max-w-28`}
                                />
                              </td>

                              <td className="p-2 min-w-48">
                                {(() => {
                                  const code = String(component.component_code || "").trim().toUpperCase();
                                  const name = String(component.component_name || "").trim();
                                  const isFormalExam = ["MID", "FINAL"].includes(code) || /mid\s*exam|final\s*exam/i.test(name);
                                  return isFormalExam ? (
                                    <span className={`text-[11px] font-semibold ${mutedText}`}>{t.oncePerSemester}</span>
                                  ) : (
                                    <select
                                      value={component.frequency === "multiple" ? "multiple" : "once"}
                                      disabled={assessmentViewOnly}
                                      onChange={(e) => setAssessmentComponents((old) => old.map((x, i) => i === index ? { ...x, frequency: e.target.value } : x))}
                                      className={`${inp} min-w-44`}
                                    >
                                      <option value="once">{t.oncePerSemester}</option>
                                      <option value="multiple">{t.multiplePerSemester}</option>
                                    </select>
                                  );
                                })()}
                              </td>

                              <td className="p-2 text-center whitespace-nowrap">
                                <button
                                  type="button"
                                  disabled={assessmentViewOnly || index === 0}
                                  onClick={() =>
                                    setAssessmentComponents((old) => {
                                      const a = [...old];
                                      [a[index - 1], a[index]] = [a[index], a[index - 1]];
                                      return a;
                                    })
                                  }
                                  className="px-2 py-1 text-blue-400 hover:text-blue-300 disabled:opacity-30 cursor-pointer"
                                  title="Move up"
                                >
                                  ↑
                                </button>

                                <button
                                  type="button"
                                  disabled={
                                    assessmentViewOnly ||
                                    index === assessmentComponents.length - 1
                                  }
                                  onClick={() =>
                                    setAssessmentComponents((old) => {
                                      const a = [...old];
                                      [a[index + 1], a[index]] = [a[index], a[index + 1]];
                                      return a;
                                    })
                                  }
                                  className="px-2 py-1 text-blue-400 hover:text-blue-300 disabled:opacity-30 cursor-pointer"
                                  title="Move down"
                                >
                                  ↓
                                </button>

                                <button
                                  type="button"
                                  disabled={assessmentViewOnly}
                                  onClick={() =>
                                    setAssessmentComponents((old) =>
                                      old.filter((_, i) => i !== index)
                                    )
                                  }
                                  className="p-1.5 text-rose-400 hover:text-rose-300 disabled:opacity-30 cursor-pointer"
                                  title={t.delete}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {!assessmentViewOnly && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setAssessmentComponents((old) => [
                              ...old,
                              {
                                id: makeId(),
                                component_name: "",
                                component_code: "",
                                max_marks: 0,
                                frequency: "once",
                                sort_order: old.length + 1,
                              },
                            ])
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 text-xs font-bold transition cursor-pointer"
                        >
                          <PlusCircle size={14} />
                          {t.addComponent}
                        </button>
                      </div>
                    )}

                    <p className={`text-[11px] ${mutedText}`}>
                      {t.semesterSharedNote}
                    </p>

                    <div
                      className={`flex justify-end gap-3 pt-4 border-t ${
                        darkMode ? "border-slate-800" : "border-slate-200"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={assessmentSaving}
                        onClick={() => {
                          setAssessmentModalOpen(false);
                          setEditingAssessmentId(null);
                        }}
                        className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-300 transition cursor-pointer disabled:opacity-40"
                      >
                        {t.cancel}
                      </button>

                      {!assessmentViewOnly && (
                        <>
                          <button
                            type="button"
                            disabled={
                              assessmentSaving ||
                              assessmentTotal !== 100 ||
                              !assessmentClassIds.length
                            }
                            onClick={() => saveAssessmentStructure(false)}
                            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-600 hover:bg-slate-500 text-white transition cursor-pointer disabled:opacity-40"
                          >
                            {t.saveDraft}
                          </button>

                          <button
                            type="button"
                            disabled={
                              assessmentSaving ||
                              assessmentTotal !== 100 ||
                              !assessmentClassIds.length
                            }
                            onClick={() => saveAssessmentStructure(true)}
                            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg transition cursor-pointer disabled:opacity-60"
                          >
                            {assessmentSaving && (
                              <Loader2 size={14} className="animate-spin" />
                            )}
                            {t.saveAndActivate}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>,
              document.body
            )}

          {/* ===================== MANAGER: EXAMS ===================== */}
          {canManageExams && tab === "exams" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: t.totalExams, value: stats.total, tone: "text-blue-400 bg-blue-500/10" },
                  { label: t.upcomingExams, value: stats.upcoming, tone: "text-amber-400 bg-amber-500/10" },
                  { label: t.papersPending, value: stats.pendingPapers, tone: "text-indigo-400 bg-indigo-500/10" },
                  { label: t.sectionsUncovered, value: stats.uncovered, tone: "text-rose-400 bg-rose-500/10" },
                ].map((s) => (
                  <div key={s.label} className={cardClassName}>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{s.label}</p>
                    <h3 className={`text-2xl font-black mt-2 inline-block px-2 rounded-lg ${s.tone}`}>{s.value}</h3>
                  </div>
                ))}
              </div>

              <div className={cardClassName}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={`border-b text-xs uppercase tracking-wider ${darkMode ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"}`}>
                        <th className="py-3 px-3">{t.examName}</th>
                        <th className="py-3 px-3">{t.subject}</th>
                        <th className="py-3 px-3">{t.grade}</th>
                        <th className="py-3 px-3">{t.subjectTeacher}</th>
                        <th className="py-3 px-3">{t.examDate}</th>
                        <th className="py-3 px-3">{t.paper}</th>
                        <th className="py-3 px-3">{t.coverage}</th>
                        <th className="py-3 px-3 text-right">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 text-xs sm:text-sm">
                      {filteredExams.map((e) => {
                        const secs = sectionsOf(e);
                        const covered = new Set((invigilatorsByExam[e.id] || []).map((i) => i.class_id));
                        const done = secs.filter((c) => covered.has(c.id)).length;
                        const st = examStatusOf(e);
                        return (
                          <tr key={e.id} className="hover:bg-blue-500/5 transition">
                            <td className="py-3 px-3 font-bold">
                              {e.exam_name}
                              <span className={`ml-2 text-[10px] font-semibold ${st === "upcoming" ? "text-amber-400" : st === "active" ? "text-emerald-400" : "text-slate-500"}`}>
                                {t[st]}
                              </span>
                            </td>
                            <td className="py-3 px-3">{subjectLabel(e)}</td>
                            <td className="py-3 px-3">{e.grade || "—"}</td>
                            <td className="py-3 px-3">{subjectTeacherLabel(e)}</td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              {formatCalendarDate(e.exam_date, calendarType)}
                              <div className="text-[11px] text-slate-500">{fmtTime(e.start_time)} – {fmtTime(e.end_time)} · {e.room || "—"}</div>
                            </td>
                            <td className="py-3 px-3"><PaperBadge status={latestPaper(e.id)?.status} t={t} /></td>
                            <td className="py-3 px-3">
                              <span className={`text-xs font-bold ${secs.length > 0 && done === secs.length ? "text-emerald-400" : "text-amber-400"}`}>
                                {done}/{secs.length}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <button onClick={() => openEdit(e)} title={t.edit} className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/25 text-blue-400 cursor-pointer mr-1"><Edit3 size={14} /></button>
                              <button onClick={() => handleDeleteExam(e)} title={t.delete} className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 cursor-pointer"><Trash2 size={14} /></button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {filteredExams.length === 0 && <EmptyState title={t.noExams} desc={t.noExamsDesc} />}
              </div>
            </div>
          )}

          {/* ===================== MANAGER: GROUPS & ROOMS ===================== */}
          {canManageExams && tab === "groups" && (
            <div className="space-y-4">
              <div className={`${cardClassName} flex items-center gap-3`}><div className="p-3 rounded-xl bg-blue-500/10 text-blue-400"><Users size={22} /></div><div><h3 className="font-bold">Student Groups & Exam Rooms</h3><p className={`text-xs ${mutedText}`}>Review group allocations and print A4 attendance rosters.</p></div></div>
              <div className={`${cardClassName} overflow-x-auto`}><table className="w-full text-left"><thead><tr className="text-xs uppercase text-slate-400 border-b"><th className="p-3">Exam</th><th className="p-3">Subject</th><th className="p-3">Date</th><th className="p-3">Sections</th><th className="p-3">Actions</th></tr></thead><tbody className="divide-y divide-slate-700/40">{filteredExams.filter((e: any) => e.student_group_splitting_enabled).map((e: any) => <tr key={e.id}><td className="p-3 font-semibold">{e.exam_name}</td><td className="p-3">{subjectLabel(e)}</td><td className="p-3">{formatCalendarDate(e.exam_date, calendarType)}</td><td className="p-3">{sectionsOf(e).length}</td><td className="p-3"><button onClick={() => openGroupPreview(e)} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"><Eye size={14} /> Preview / Print</button></td></tr>)}</tbody></table>{filteredExams.filter((e: any) => e.student_group_splitting_enabled).length === 0 && <EmptyState title="No group-splitting exams" desc="Enable student group splitting when creating an exam." />}</div>
            </div>
          )}

          {/* ===================== MANAGER: PAPERS ===================== */}
          {canManageExams && tab === "papers" && (
            <div className={cardClassName}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-xs uppercase tracking-wider ${darkMode ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"}`}>
                      <th className="py-3 px-3">{t.examName}</th>
                      <th className="py-3 px-3">{t.subjectTeacher}</th>
                      <th className="py-3 px-3">{t.paper}</th>
                      <th className="py-3 px-3">{t.status}</th>
                      <th className="py-3 px-3 text-right">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-xs sm:text-sm">
                    {filteredExams.map((e) => {
                      const p = latestPaper(e.id);
                      return (
                        <tr key={e.id} className="hover:bg-blue-500/5 transition align-top">
                          <td className="py-3 px-3 font-bold">{e.exam_name}<div className="text-[11px] font-normal text-slate-500">{subjectLabel(e)} · {e.grade || "—"}</div></td>
                          <td className="py-3 px-3">{subjectTeacherLabel(e)}</td>
                          <td className="py-3 px-3">
                            {p ? (
                              <>
                                <div className="flex items-center gap-1.5"><FileText size={14} className="text-blue-400" /> {p.file_name}</div>
                                <div className="text-[11px] text-slate-500">{fmtDateTime(p.submitted_at, calendarType)}</div>
                              </>
                            ) : <span className="italic text-slate-500">{t.paperNone}</span>}
                          </td>
                          <td className="py-3 px-3">
                            <PaperBadge status={p?.status} t={t} />
                            {p?.status === "rejected" && p.review_note && (
                              <div className="text-[11px] text-rose-400 mt-1 max-w-[220px]">{t.reviewNote}: {p.review_note}</div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap space-x-1">
                            {p && (
                              <button onClick={() => openPaper(p)} className="px-2.5 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-bold cursor-pointer inline-flex items-center gap-1">
                                <Eye size={13} /> {p.status === "approved" ? t.print : t.open}
                              </button>
                            )}
                            {p?.status === "pending" && (
                              <>
                                <button onClick={() => reviewPaper(p, e, "approved")} className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-xs font-bold cursor-pointer">{t.approve}</button>
                                <button onClick={() => { setRejectTarget({ paper: p, exam: e }); setRejectNote(""); }} className="px-2.5 py-1.5 rounded-lg bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 text-xs font-bold cursor-pointer">{t.reject}</button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {filteredExams.length === 0 && <EmptyState title={t.noExams} desc={t.noExamsDesc} />}
            </div>
          )}

          {/* ===================== MANAGER: INVIGILATORS ===================== */}
          {canManageExams && tab === "invigilators" && (
            <div className={`${cardClassName} space-y-5`}>
              <Field label={t.selectExam}>
                <select value={invExamId} onChange={(e) => setInvExamId(e.target.value)} className={inp}>
                  <option value="">{t.selectExam}</option>
                  {exams.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.exam_name} — {subjectLabel(e)} ({e.grade || "—"}) {formatCalendarDate(e.exam_date, calendarType)}
                    </option>
                  ))}
                </select>
              </Field>

              {invExam && (
                <>
                  <div className={`text-xs ${mutedText} flex flex-wrap gap-x-4 gap-y-1`}>
                    <span className="flex items-center gap-1"><Calendar size={13} /> {formatCalendarDate(invExam.exam_date, calendarType)} · {fmtTime(invExam.start_time)}–{fmtTime(invExam.end_time)}</span>
                    <span className="flex items-center gap-1"><MapPin size={13} /> {invExam.room || "—"}</span>
                    <span>{t.subjectTeacher}: {subjectTeacherLabel(invExam)}</span>
                  </div>

                  <h4 className="text-sm font-bold">{t.sectionsOf}</h4>
                  {invSections.length === 0 && <p className={`text-xs ${mutedText}`}>{t.noSections}</p>}

                  <div className="space-y-3">
                    {invSections.map((cls) => {
                      const d = invDraft[cls.id] || { teacher_id: "", room: "" };
                      const busy = busyFor(d.teacher_id, invExam, cls.id);
                      return (
                        <div key={cls.id} className={`p-3 rounded-xl border grid grid-cols-1 md:grid-cols-[120px_1fr_180px_auto] gap-3 items-center ${darkMode ? "border-slate-700 bg-slate-800/30" : "border-slate-200 bg-slate-50"}`}>
                          <div className="font-bold text-sm">{cls.class_name}</div>
                          <div>
                            <select
                              value={d.teacher_id}
                              onChange={(ev) =>
                                setInvDraft((prev) => ({
                                  ...prev,
                                  [cls.id]: { ...d, teacher_id: ev.target.value },
                                }))
                              }
                              className={inp}
                            >
                              <option value="">{t.chooseTeacher}</option>
                              {invigilatorOptions(invExam).map((x) => {
                                const isSubjectTeacher = x.id === invExam.teacher_id;
                                const isBusy = busyFor(x.id, invExam, cls.id);
                                return (
                                  <option key={x.id} value={x.id}>
                                    {personName(x)}
                                    {isSubjectTeacher ? ` (${t.subjectTeacher})` : ""}
                                    {isBusy ? ` ⚠ ${t.busy}` : ""}
                                  </option>
                                );
                              })}
                            </select>
                            {busy && <p className="text-[11px] text-rose-400 mt-1 flex items-center gap-1"><AlertTriangle size={11} /> {t.busyWarn}</p>}
                          </div>
                          <input
                            value={d.room} placeholder={t.roomOptional}
                            onChange={(ev) => setInvDraft((prev) => ({ ...prev, [cls.id]: { ...d, room: ev.target.value } }))}
                            className={inp}
                          />
                          <button onClick={() => saveInvigilator(invExam, cls)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer">{t.save}</button>
                        </div>
                      );
                    })}
                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={handleSaveAllInvigilators}
                        disabled={savingAll}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white transition"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {savingAll
                          ? (t.saving || "Saving...")
                          : (t.saveAll || "Save All Invigilators")}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===================== MANAGER: DEADLINES ===================== */}
          {canManageExams && tab === "deadlines" && (
            <div className={cardClassName}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-xs uppercase tracking-wider ${darkMode ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"}`}>
                      <th className="py-3 px-3">{t.examName}</th>
                      <th className="py-3 px-3">{t.subjectTeacher}</th>
                      <th className="py-3 px-3">{t.paper}</th>
                      <th className="py-3 px-3">{t.paperDeadline}</th>
                      <th className="py-3 px-3 text-right">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-xs sm:text-sm">
                    {filteredExams.map((e) => {
                      const draft = deadlineDraft[e.id];
                      const value = draft !== undefined ? draft : toLocalInput(e.paper_deadline);
                      const p = latestPaper(e.id);
                      const late = deadlinePassed(e) && p?.status !== "approved";
                      return (
                        <tr key={e.id} className="hover:bg-blue-500/5 transition">
                          <td className="py-3 px-3 font-bold">{e.exam_name}<div className="text-[11px] font-normal text-slate-500">{subjectLabel(e)} · {e.grade || "—"}</div></td>
                          <td className="py-3 px-3">{subjectTeacherLabel(e)}</td>
                          <td className="py-3 px-3"><PaperBadge status={p?.status} t={t} /></td>
                          <td className="py-3 px-3">
                            <div className="flex flex-col sm:flex-row gap-2 min-w-[220px]">
                              <div className="min-w-0 flex-1">
                                <CalendarDatePicker
                                  value={value ? value.slice(0, 10) : ""}
                                  calendarType={calendarType}
                                  inputClass={inp}
                                  dark={darkMode}
                                  placeholder={calendarType === "ethiopian" ? "Select Ethiopian date" : "Select Gregorian date"}
                                  ariaLabel={t.paperDeadline}
                                  onChange={(date) => {
                                    const time = value && value.includes("T") ? value.slice(11, 16) : "23:59";
                                    setDeadlineDraft((prev) => ({ ...prev, [e.id]: date ? `${date}T${time}` : "" }));
                                  }}
                                />
                              </div>
                              <input
                                type="time"
                                value={value && value.includes("T") ? value.slice(11, 16) : "23:59"}
                                onChange={(ev) => {
                                  const date = value ? value.slice(0, 10) : "";
                                  setDeadlineDraft((prev) => ({ ...prev, [e.id]: date ? `${date}T${ev.target.value}` : "" }));
                                }}
                                className={`${inp} sm:max-w-[112px]`}
                              />
                            </div>
                            {!e.paper_deadline && draft === undefined && <span className="text-[11px] text-slate-500 ml-1">{t.noDeadline}</span>}
                            {late && <span className="text-[11px] text-rose-400 font-bold ml-2">{t.overdue}</span>}
                          </td>
                          <td className="py-3 px-3 text-right">
                            {draft !== undefined && (
                              <button onClick={() => saveDeadline(e)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer">{t.saveDeadline}</button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {filteredExams.length === 0 && <EmptyState title={t.noExams} desc={t.noExamsDesc} />}
            </div>
          )}

          {/* ===================== MANAGER: REPORTS ===================== */}
          {canManageExams && tab === "reports" && (
            <div className={`${cardClassName} space-y-4`}>
              <div className="flex flex-wrap gap-2 justify-end">
                <button onClick={exportCsv} className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"><Download size={15} /> {t.exportCsv}</button>
                <button onClick={printReport} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"><Printer size={15} /> {t.printReport}</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-[11px] uppercase tracking-wider ${darkMode ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"}`}>
                      {reportHeaders.map((h) => <th key={h} className="py-3 px-2 whitespace-nowrap">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-xs">
                    {reportRows.map((r, idx) => (
                      <tr key={idx} className="hover:bg-blue-500/5">
                        {reportKeys.map((k) => (
                          <td key={k} className="py-2 px-2 whitespace-nowrap">
                            {k === "paper" ? <PaperBadge status={r.paper === "none" ? undefined : r.paper} t={t} /> : (r[k] || "—")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {reportRows.length === 0 && <EmptyState title={t.noExams} desc={t.noExamsDesc} />}
            </div>
          )}

          {/* ===================== TEACHER: CREATED EXAMS ===================== */}
          {isTeacher && !myTeacher && (
            <div className={`${cardClassName} text-center text-sm font-semibold text-amber-500`}>{t.noTeacherRecord}</div>
          )}

          {isTeacher && myTeacher && tab === "created" && (() => {
            const mine = exams.filter((e) => e.teacher_id === myTeacher.id);
            if (mine.length === 0) return <div className={cardClassName}><EmptyState title={t.createdEmpty} /></div>;
            return (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {mine.map((e) => {
                  const p = latestPaper(e.id);
                  const passed = deadlinePassed(e);
                  const canUpload = !passed && p?.status !== "approved";
                  return (
                    <div key={e.id} className={`${cardClassName} space-y-3`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold">{e.exam_name}</h3>
                          <p className={`text-xs ${mutedText}`}>{subjectLabel(e)} · {e.grade || "—"} · {e.term || ""}</p>
                        </div>
                        <PaperBadge status={p?.status} t={t} />
                      </div>

                      <div className={`text-xs ${mutedText} flex flex-wrap gap-x-4 gap-y-1`}>
                        <span className="flex items-center gap-1"><Calendar size={13} /> {formatCalendarDate(e.exam_date, calendarType)} · {fmtTime(e.start_time)}–{fmtTime(e.end_time)}</span>
                        <span className="flex items-center gap-1"><Clock size={13} /> {t.deadline}: {e.paper_deadline ? fmtDateTime(e.paper_deadline, calendarType) : t.noDeadline}</span>
                      </div>

                      {passed && p?.status !== "approved" && (
                        <p className="text-xs text-rose-400 font-semibold flex items-center gap-1"><AlertTriangle size={13} /> {t.deadlinePassed}</p>
                      )}
                      {p && <p className="text-xs flex items-center gap-1.5"><FileText size={13} className="text-blue-400" /> {p.file_name}</p>}
                      {p?.status === "rejected" && p.review_note && (
                        <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2">{t.reviewNote}: {p.review_note}</p>
                      )}
                      {p?.status === "approved" && (
                        <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2">{t.approvedOpen}</p>
                      )}

                      <div className="flex flex-wrap gap-2 pt-1">
                        {p && (
                          <button onClick={() => openPaper(p)} className="px-3 py-1.5 rounded-xl bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-bold cursor-pointer inline-flex items-center gap-1">
                            <Eye size={13} /> {p.status === "approved" ? t.print : t.open}
                          </button>
                        )}
                        {canUpload && (
                          <label className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                            {uploadingId === e.id ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                            {p ? t.replace : t.upload}
                            <input
                              type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                              className="hidden" disabled={uploadingId === e.id}
                              onChange={(ev) => { handleUpload(e, ev.target.files?.[0]); ev.target.value = ""; }}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {/* ===================== TEACHER: ASSIGNED INVIGILATIONS ===================== */}
          {isTeacher && myTeacher && tab === "assigned" && (() => {
            const duties = invigilators.filter((i) => i.teacher_id === myTeacher.id && examById[i.exam_id]);
            if (duties.length === 0) return <div className={cardClassName}><EmptyState title={t.assignedEmpty} /></div>;
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {duties.map((iv) => {
                  const e = examById[iv.exam_id];
                  const cls = classById[iv.class_id];
                  const p = latestPaper(e.id);
                  return (
                    <div key={iv.id} className={`${cardClassName} space-y-2.5`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold">{e.exam_name}</h3>
                          <p className={`text-xs ${mutedText}`}>{subjectLabel(e)} · {cls?.class_name || e.grade || "—"}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">{t.invigilatorDuty}</span>
                      </div>
                      <div className={`text-xs ${mutedText} flex flex-wrap gap-x-4 gap-y-1`}>
                        <span className="flex items-center gap-1"><Calendar size={13} /> {formatCalendarDate(e.exam_date, calendarType)}</span>
                        <span className="flex items-center gap-1"><Clock size={13} /> {fmtTime(e.start_time)}–{fmtTime(e.end_time)}</span>
                        <span className="flex items-center gap-1"><MapPin size={13} /> {iv.room || e.room || "—"}</span>
                      </div>
                      {p?.status === "approved" && (
                        <button onClick={() => openPaper(p)} className="px-3 py-1.5 rounded-xl bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-xs font-bold cursor-pointer inline-flex items-center gap-1">
                          <Eye size={13} /> {t.morning} / {t.print}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}

     {/* ===================== CREATE / EDIT EXAM MODAL ===================== */}
{modalOpen && canManageExams && createPortal(
  <div className="page-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
    <div
      className={`page-modal-panel relative w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-3xl shadow-2xl border ${
        darkMode
          ? "bg-[#0B1120] border-blue-500/25 text-slate-100 shadow-blue-950/40"
          : "bg-white border-slate-200 text-slate-900 shadow-slate-900/15"
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${
          darkMode
            ? "bg-gradient-to-r from-[#0F172A] via-[#111D36] to-[#0F172A] border-slate-800/90"
            : "bg-gradient-to-r from-slate-50 via-blue-50/50 to-slate-50 border-slate-200"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
              darkMode
                ? "bg-blue-500/15 border-blue-400/25 text-blue-400"
                : "bg-blue-50 border-blue-200 text-blue-600"
            }`}
          >
            <FileSpreadsheet size={18} />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold tracking-tight">
              {editingExam ? t.editExam : t.newExam}
            </h3>
            <p className={`text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
              Set exam details, assessment structure, subjects, schedule, and groups
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(false)}
          className={`p-2 rounded-xl transition cursor-pointer ${
            darkMode
              ? "text-slate-400 hover:text-white hover:bg-slate-800"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <X size={20} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSaveExam} className="flex flex-col flex-1 min-h-0">
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {(() => {
            const styledInput = `w-full h-10 px-3.5 rounded-xl text-xs sm:text-sm font-medium border outline-none transition-all ${
              darkMode
                ? "bg-[#111A2E] border-slate-700/80 text-white placeholder:text-slate-500 hover:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
            }`;
            const styledSelect = `${styledInput} appearance-none pr-9 cursor-pointer bg-no-repeat bg-[length:16px_16px] bg-[position:right_12px_center] ${
              darkMode
                ? "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")]"
                : "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")]"
            }`;
            const readonlyInput = `w-full h-10 px-3.5 rounded-xl text-xs sm:text-sm font-semibold border outline-none cursor-not-allowed ${
              darkMode
                ? "bg-slate-900/75 border-slate-800 text-slate-400"
                : "bg-slate-100 border-slate-200 text-slate-500"
            }`;
            const sectionBox = `rounded-2xl border p-4 sm:p-5 space-y-4 ${
              darkMode
                ? "bg-[#0F172A]/85 border-slate-800/90"
                : "bg-slate-50/75 border-slate-200/80"
            }`;

            return (
              <>
                {/* 1. Exam Info */}
                <div className={sectionBox}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                      Exam Information
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        darkMode
                          ? "bg-blue-500/10 border-blue-500/20 text-blue-300"
                          : "bg-blue-50 border-blue-200 text-blue-700"
                      }`}
                    >
                      {form.academic_year || "Not configured"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label={t.examName}>
                      <input
                        required
                        value={form.exam_name}
                        onChange={(e) => setForm({ ...form, exam_name: e.target.value })}
                        className={styledInput}
                      />
                    </Field>

                    <Field label={t.examType}>
                      <select
                        value={form.exam_type}
                        onChange={(e) => setForm({ ...form, exam_type: e.target.value })}
                        className={styledSelect}
                      >
                        <option>Mid-Term</option>
                        <option>Final</option>
                        <option>Quiz</option>
                        <option>Continuous Assessment</option>
                        <option>Practical</option>
                      </select>
                    </Field>

                    <Field label={t.academicYear}>
                      <input
                        value={form.academic_year}
                        readOnly
                        className={readonlyInput}
                        placeholder="Not configured"
                      />
                    </Field>

                    <Field label={t.term}>
                      <select
                        value={form.term}
                        onChange={(e) => setForm({ ...form, term: e.target.value })}
                        className={styledSelect}
                      >
                        <option>Term 1</option>
                        <option>Term 2</option>
                        <option>Term 3</option>
                        <option>Semester 1</option>
                        <option>Semester 2</option>
                      </select>
                    </Field>
                  </div>
                </div>

                {/* 2. Assessment, Grade & Subjects */}
                <div className={sectionBox}>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    Assessment & Subjects
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Assessment Structure">
                      <select
                        required
                        value={form.assessment_structure_id}
                        disabled={examAssessmentLoading}
                        onChange={(e) => {
                          const structureId = e.target.value;
                          const struct = examAssessmentOptions.find((x: any) => x.id === structureId);
                          const linkedClasses = classes.filter(
                            (c: any) =>
                              struct?.class_ids?.includes(c.id) &&
                              (!isManager || c.school_branch_id === branchId)
                          );
                          const gradeNames = Array.from(
                            new Set(
                              linkedClasses
                                .map((c: any) => String(c.grade || "").trim())
                                .filter(Boolean)
                            )
                          ).join(", ");
                          const firstClass = linkedClasses[0] || null;
                          setForm({
                            ...form,
                            assessment_structure_id: structureId,
                            class_id: firstClass?.id || "",
                            grade: gradeNames,
                            subject_id: "",
                            teacher_id: "",
                          });
                          setSelectedSubjectIds([]);
                        }}
                        className={styledSelect}
                      >
                        <option value="">
                          {examAssessmentLoading
                            ? "Loading active assessments..."
                            : "— Select Assessment Structure —"}
                        </option>
                        {examAssessmentOptions.map((x: any) => (
                          <option key={x.id} value={x.id}>
                            {x.structure_name || "Assessment"} (v{x.version})
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Semester">
                      <select
                        required
                        value={form.assessment_semester}
                        onChange={(e) =>
                          setForm({ ...form, assessment_semester: e.target.value })
                        }
                        className={styledSelect}
                      >
                        <option value="">— Select Semester —</option>
                        <option value="1">Semester 1</option>
                        <option value="2">Semester 2</option>
                      </select>
                    </Field>

                    <Field label={t.grade}>
                      <input
                        value={form.grade}
                        readOnly
                        className={readonlyInput}
                        placeholder="Auto-filled from Assessment Structure"
                      />
                    </Field>

                    {editingExam ? (
                      <Field label={t.subject}>
                        <select
                          required
                          value={form.subject_id}
                          onChange={(e) =>
                            setForm({ ...form, subject_id: e.target.value, teacher_id: "" })
                          }
                          className={styledSelect}
                        >
                          <option value="">—</option>
                          {formSubjects.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.subject_name}
                            </option>
                          ))}
                        </select>
                      </Field>
                    ) : (
                      <div className="sm:col-span-2">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label className="block text-[11px] font-semibold uppercase text-slate-400">
                            {t.subject} ({selectedSubjectIds.length} selected)
                          </label>
                          <div className="flex items-center gap-2 text-xs font-medium">
                            <button
                              type="button"
                              onClick={() => {
                                const allIds = formSubjects.map((s: any) => String(s.id));
                                setSelectedSubjectIds(allIds);
                                setForm({ ...form, subject_id: allIds[0] || "", teacher_id: "" });
                              }}
                              className="text-blue-400 hover:underline cursor-pointer"
                            >
                              Select all
                            </button>
                            <span className="text-slate-600">·</span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSubjectIds([]);
                                setForm({ ...form, subject_id: "", teacher_id: "" });
                              }}
                              className="text-slate-400 hover:underline cursor-pointer"
                            >
                              Clear
                            </button>
                          </div>
                        </div>

                        <div
                          className={`max-h-40 overflow-y-auto rounded-2xl border p-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 ${
                            darkMode
                              ? "bg-[#0B1120] border-slate-800"
                              : "bg-white border-slate-200"
                          }`}
                        >
                          {formSubjects.map((s: any) => {
                            const id = String(s.id);
                            const checked = selectedSubjectIds.includes(id);
                            return (
                              <label
                                key={id}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer select-none transition ${
                                  checked
                                    ? darkMode
                                      ? "bg-blue-600/15 border-blue-500/50 text-blue-200"
                                      : "bg-blue-50 border-blue-400 text-blue-800"
                                    : darkMode
                                      ? "bg-[#111A2E]/70 border-slate-800 text-slate-300 hover:border-slate-700"
                                      : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    const next = e.target.checked
                                      ? Array.from(new Set([...selectedSubjectIds, id]))
                                      : selectedSubjectIds.filter((item) => item !== id);
                                    setSelectedSubjectIds(next);
                                    setForm({
                                      ...form,
                                      subject_id: next[0] || "",
                                      teacher_id: "",
                                    });
                                  }}
                                  className="rounded border-slate-500 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="truncate">{s.subject_name}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <Field label={t.subjectTeacher}>
                      <select
                        required={Boolean(editingExam || selectedSubjectIds.length <= 1)}
                        value={form.teacher_id}
                        onChange={(e) => setForm({ ...form, teacher_id: e.target.value })}
                        className={styledSelect}
                      >
                        <option value="">
                          {editingExam || selectedSubjectIds.length <= 1
                            ? "—"
                            : "Auto-assign teacher per subject"}
                        </option>
                        {formTeachers.map((x) => (
                          <option key={x.id} value={x.id}>
                            {personName(x)}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label={t.room}>
                      <input
                        value={form.room}
                        onChange={(e) => setForm({ ...form, room: e.target.value })}
                        placeholder="Hall A"
                        className={styledInput}
                      />
                    </Field>
                  </div>
                </div>

                {/* 3. Schedule & Marks */}
                <div className={sectionBox}>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Schedule & Marks
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label={t.examDate}>
                      <CalendarDatePicker
                        required
                        value={form.exam_date}
                        calendarType={calendarType}
                        inputClass={styledInput}
                        dark={darkMode}
                        placeholder={
                          calendarType === "ethiopian"
                            ? "Select Ethiopian date"
                            : "Select Gregorian date"
                        }
                        ariaLabel={t.examDate}
                        onChange={(date) => setForm({ ...form, exam_date: date })}
                      />
                    </Field>

                    <div className="grid grid-cols-2 gap-2.5">
                      <Field label={t.startTime}>
                        <input
                          type="time"
                          value={form.start_time}
                          onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                          className={styledInput}
                        />
                      </Field>
                      <Field label={t.endTime}>
                        <input
                          type="time"
                          value={form.end_time}
                          onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                          className={styledInput}
                        />
                      </Field>
                    </div>

                    <Field label={t.maxMarks}>
                      <input
                        type="number"
                        min="1"
                        required
                        value={form.max_marks}
                        onChange={(e) => setForm({ ...form, max_marks: e.target.value })}
                        className={styledInput}
                      />
                    </Field>

                    <Field label={t.passingMarks}>
                      <input
                        type="number"
                        min="0"
                        required
                        value={form.passing_marks}
                        onChange={(e) => setForm({ ...form, passing_marks: e.target.value })}
                        className={styledInput}
                      />
                    </Field>

                    <div className="sm:col-span-2">
                      <Field label={t.paperDeadline}>
                        <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2.5">
                          <CalendarDatePicker
                            value={form.paper_deadline ? form.paper_deadline.slice(0, 10) : ""}
                            calendarType={calendarType}
                            inputClass={styledInput}
                            dark={darkMode}
                            placeholder={
                              calendarType === "ethiopian"
                                ? "Select Ethiopian date"
                                : "Select Gregorian date"
                            }
                            ariaLabel={t.paperDeadline}
                            onChange={(date) => {
                              const time =
                                form.paper_deadline && form.paper_deadline.includes("T")
                                  ? form.paper_deadline.slice(11, 16)
                                  : "23:59";
                              setForm({
                                ...form,
                                paper_deadline: date ? `${date}T${time}` : "",
                              });
                            }}
                          />
                          <input
                            type="time"
                            value={
                              form.paper_deadline && form.paper_deadline.includes("T")
                                ? form.paper_deadline.slice(11, 16)
                                : "23:59"
                            }
                            onChange={(e) => {
                              const date = form.paper_deadline
                                ? form.paper_deadline.slice(0, 10)
                                : "";
                              setForm({
                                ...form,
                                paper_deadline: date ? `${date}T${e.target.value}` : "",
                              });
                            }}
                            className={styledInput}
                          />
                        </div>
                      </Field>
                    </div>
                  </div>
                </div>

                {/* 4. Student Group Splitting (Nashqad qurxoon, function-kii oo aan la beddelin) */}
                <div
                  className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                    darkMode
                      ? "bg-[#0F172A]/85 border-slate-700/70"
                      : "bg-slate-50/75 border-slate-200"
                  }`}
                >
              <div className="flex items-center justify-between gap-3">
  <div>
    <p className="text-sm font-bold">Student Group Splitting</p>
    <p className={`text-xs ${mutedText}`}>
      Divide each section into exam groups and rooms.
    </p>
  </div>

  <div className="flex items-center gap-2.5">
    <span
      className={`text-xs font-bold ${
        groupSplittingEnabled
          ? "text-emerald-400"
          : darkMode
          ? "text-slate-400"
          : "text-slate-500"
      }`}
    >
      {groupSplittingEnabled ? "Enabled" : "Disabled"}
    </span>

    <button
      type="button"
      role="switch"
      aria-checked={groupSplittingEnabled}
      aria-label="Toggle Student Group Splitting"
      onClick={() => setGroupSplittingEnabled((v) => !v)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
        groupSplittingEnabled
          ? "bg-blue-600 border-blue-500"
          : darkMode
          ? "bg-slate-700 border-slate-600"
          : "bg-slate-300 border-slate-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          groupSplittingEnabled ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  </div>
</div>

                  {groupSplittingEnabled &&
                    (!form.assessment_structure_id ? (
                      <p className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
                        Select an Assessment Structure first.
                      </p>
                    ) : groupLoading ? (
                      <p className="text-xs text-blue-400">Loading section enrollments...</p>
                    ) : (
                      <div className="space-y-3">
                        {examAssessmentClasses.map((cls: any) => {
                          const expected = sectionEnrollments[cls.id] || 0;
                          const groups = sectionGroups[cls.id] || [];
                          const assigned = groups.reduce(
                            (s, g) => s + Number(g.student_count || 0),
                            0
                          );
                          return (
                            <div
                              key={cls.id}
                              className={`rounded-xl border p-3.5 space-y-2.5 ${
                                darkMode
                                  ? "bg-[#0B1120] border-slate-800"
                                  : "bg-white border-slate-200"
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold">
                                  {cls.class_name || cls.grade} ({expected} students)
                                </span>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                      assigned === expected
                                        ? "bg-emerald-500/15 text-emerald-400"
                                        : "bg-amber-500/15 text-amber-400"
                                    }`}
                                  >
                                    {assigned}/{expected}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSectionGroups((p) => ({
                                        ...p,
                                        [cls.id]: [
                                          ...(p[cls.id] || []),
                                          {
                                            group_number: (p[cls.id]?.length || 0) + 1,
                                            student_count: 0,
                                            room: "",
                                          },
                                        ],
                                      }))
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-xs font-bold transition cursor-pointer"
                                  >
                                    + Add Group
                                  </button>
                                </div>
                              </div>

                              {groups.map((g, idx) => (
                                <div
                                  key={idx}
                                  className="grid grid-cols-[90px_1fr_1fr_auto] gap-2 items-center"
                                >
                                  <span className="text-xs font-semibold text-slate-400">
                                    Group {idx + 1}
                                  </span>
                                  <input
                                    type="number"
                                    min="0"
                                    value={g.student_count}
                                    onChange={(e) =>
                                      setSectionGroups((p) => ({
                                        ...p,
                                        [cls.id]: (p[cls.id] || []).map((x, i) =>
                                          i === idx
                                            ? { ...x, student_count: Number(e.target.value) }
                                            : x
                                        ),
                                      }))
                                    }
                                    className={styledInput}
                                  />
                                  <input
                                    value={g.room}
                                    placeholder="Room"
                                    onChange={(e) =>
                                      setSectionGroups((p) => ({
                                        ...p,
                                        [cls.id]: (p[cls.id] || []).map((x, i) =>
                                          i === idx ? { ...x, room: e.target.value } : x
                                        ),
                                      }))
                                    }
                                    className={styledInput}
                                  />
                                  <button
                                    type="button"
                                    disabled={groups.length <= 1}
                                    onClick={() =>
                                      setSectionGroups((p) => ({
                                        ...p,
                                        [cls.id]: (p[cls.id] || [])
                                          .filter((_, i) => i !== idx)
                                          .map((x, i) => ({ ...x, group_number: i + 1 })),
                                      }))
                                    }
                                    className="px-2.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-xs font-bold disabled:opacity-40 transition cursor-pointer"
                                  >
                                    Remove
                                  </button>
                                </div>
                              ))}
                            </div>
                          );
                        })}

                        {groupValidationErrors.length > 0 && (
                          <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-400 space-y-1">
                            {groupValidationErrors.map((er) => (
                              <p key={er}>{er}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                </div>

                {/* 5. Instructions */}
                <div className={sectionBox}>
                  <Field label={t.instructions}>
                    <textarea
                      rows={2}
                      value={form.instructions}
                      onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                      placeholder="Optional exam guidelines..."
                      className={`w-full p-3.5 rounded-xl text-xs sm:text-sm font-medium border outline-none transition-all resize-none ${
                        darkMode
                          ? "bg-[#111A2E] border-slate-700/80 text-white placeholder:text-slate-500 hover:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                          : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                      }`}
                    />
                  </Field>
                </div>
              </>
            );
          })()}
        </div>

        {/* Sticky Footer */}
        <div
          className={`flex justify-end gap-3 px-6 py-4 border-t shrink-0 ${
            darkMode
              ? "bg-[#0F172A] border-slate-800/90"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-300 cursor-pointer"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={
              saving ||
              (groupSplittingEnabled && (groupLoading || groupValidationErrors.length > 0))
            }
            className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving && <Loader2 size={14} className="animate-spin" />} {t.save}
          </button>
        </div>
      </form>
    </div>
  </div>,
  document.body
)}

          {/* ===================== GROUP ROSTER PREVIEW MODAL ===================== */}
          {groupPreviewExam && createPortal(<div className="page-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"><div className={`page-modal-panel relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl border ${darkMode ? "bg-[#111827] border-blue-500/30 text-white" : "bg-white border-slate-200 text-slate-900"}`}><div className="flex items-center justify-between mb-4"><h3 className="text-lg font-bold">{groupPreviewExam.exam_name} — Group Rosters</h3><div className="flex items-center gap-2"><button onClick={printGroupPreview} disabled={groupPreviewLoading || !groupPreviewData.length} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold disabled:opacity-50"><Printer size={14} /> Print A4</button><button onClick={() => setGroupPreviewExam(null)} className="p-2 text-slate-400 hover:text-white"><X size={20} /></button></div></div>{groupPreviewLoading ? <p className="py-12 text-center text-sm">Loading rosters...</p> : <div className="space-y-4">{groupPreviewData.map((p: any, idx: number) => (<div key={idx} className="rounded-xl border border-slate-700/60 p-4 space-y-2"><div className="flex flex-wrap justify-between gap-2"><span className="font-bold text-sm">{p.class.class_name || p.class.grade} · Group {p.group.group_number} · Room {p.group.room}</span><span className="text-xs text-slate-400">{p.students.length} students</span></div><table className="w-full text-xs text-left"><thead><tr className="border-b border-slate-700/60 text-slate-400"><th className="py-2">#</th><th className="py-2">Admission No.</th><th className="py-2">Student Name</th></tr></thead><tbody>{p.students.map((st: any, i: number) => <tr key={st.id} className="border-b border-slate-800/40"><td className="py-1.5">{i + 1}</td><td className="py-1.5">{st.admission_number || "—"}</td><td className="py-1.5">{[st.first_name, st.second_name, st.last_name].filter(Boolean).join(" ")}</td></tr>)}</tbody></table></div>))}</div>}</div></div>, document.body)}

          {/* ===================== REJECT MODAL ===================== */}
          {rejectTarget && createPortal(
            <div className="page-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <div className={`page-modal-panel relative w-full max-w-md rounded-3xl p-6 shadow-2xl border space-y-4 ${
                darkMode ? "bg-[#111827] border-rose-500/30 text-white" : "bg-white border-slate-200 text-slate-900"
              }`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-rose-400">{t.rejectTitle}</h3>
                  <button onClick={() => setRejectTarget(null)} className="text-slate-400 hover:text-white cursor-pointer"><X size={18} /></button>
                </div>
                <Field label={t.rejectReason}>
                  <textarea rows={3} value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} className={inp} />
                </Field>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setRejectTarget(null)} className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-300 cursor-pointer">{t.cancel}</button>
                  <button onClick={confirmReject} className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer">{t.reject}</button>
                </div>
              </div>
            </div>,
            document.body
          )}

          {/* ===================== DELETE CONFIRMATION MODAL ===================== */}
          {deleteTarget && createPortal(
            <div className="page-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <div className={`page-modal-panel relative w-full max-w-md rounded-3xl p-6 shadow-2xl border space-y-5 ${
                darkMode ? "bg-[#111827] border-rose-500/30 text-white" : "bg-white border-slate-200 text-slate-900"
              }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0">
                      <Trash2 size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-rose-400">{t.delete}</h3>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>{deleteTarget.exam_name}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => setDeleteTarget(null)}
                    className="text-slate-400 hover:text-white cursor-pointer disabled:opacity-40"
                  >
                    <X size={18} />
                  </button>
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
                  {t.confirmDelete}
                </p>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => setDeleteTarget(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-300 cursor-pointer disabled:opacity-40"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={confirmDeleteExam}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
                  >
                    {deleting && <Loader2 size={14} className="animate-spin" />}
                    {t.delete}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}

          {/* ===================== ALERT / STATUS MODAL ===================== */}
          {alertModal && createPortal(
            <div className="page-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <div
                className={`page-modal-panel relative w-full max-w-md rounded-3xl p-6 shadow-2xl border space-y-5 ${
                  alertModal.type === "success"
                    ? darkMode
                      ? "bg-[#111827] border-emerald-500/30 text-white"
                      : "bg-white border-emerald-200 text-slate-900"
                    : darkMode
                      ? "bg-[#111827] border-rose-500/30 text-white"
                      : "bg-white border-rose-200 text-slate-900"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-11 w-11 rounded-2xl border flex items-center justify-center shrink-0 ${
                        alertModal.type === "success"
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          : "bg-rose-500/15 border-rose-500/30 text-rose-400"
                      }`}
                    >
                      {alertModal.type === "success" ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                    </div>
                    <div>
                      <h3
                        className={`text-base font-bold ${
                          alertModal.type === "success" ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {alertModal.title}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAlertModal(null)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
                  {alertModal.text}
                </p>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setAlertModal(null)}
                    className={`px-5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer ${
                      alertModal.type === "success"
                        ? "bg-emerald-600 hover:bg-emerald-500"
                        : "bg-rose-600 hover:bg-rose-500"
                    }`}
                  >
                    OK
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
        </div>
      </div>
    </div>
  );
}