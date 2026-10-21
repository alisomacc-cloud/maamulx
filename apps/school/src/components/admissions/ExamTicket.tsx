
import React from "react";
import type {
  AppLanguage,
  AppTheme,
  Exam,
  ExamTicketProps,
  SchoolBranch,
  SchoolClass,
  SchoolInfo,
  StudentWithRelations,
} from "../../types";

/* =========================================================
   TRANSLATIONS
========================================================= */

const translations: Record<
  AppLanguage,
  {
    examination: string;
    examinationTicket: string;
    studentInformation: string;
    studentId: string;
    studentName: string;
    class: string;
    branch: string;
    gender: string;
    dateOfBirth: string;

    examInformation: string;
    examinationName: string;
    subject: string;
    date: string;
    time: string;
    duration: string;
    room: string;
    examCode: string;
    academicYear: string;
    term: string;
    maxMarks: string;
    passingMarks: string;

    instructions: string;
    candidateSignature: string;
    principal: string;
    issuedBy: string;

    schoolErp: string;
    poweredBy: string;
    notSpecified: string;
  }
> = {
  en: {
    examination: "EXAMINATION",
    examinationTicket: "EXAMINATION TICKET",
    studentInformation: "STUDENT INFORMATION",
    studentId: "Student ID",
    studentName: "Student Name",
    class: "Class",
    branch: "Branch",
    gender: "Gender",
    dateOfBirth: "Date of Birth",

    examInformation: "EXAMINATION INFORMATION",
    examinationName: "Examination",
    subject: "Subject",
    date: "Date",
    time: "Time",
    duration: "Duration",
    room: "Room",
    examCode: "Exam Code",
    academicYear: "Academic Year",
    term: "Term",
    maxMarks: "Max Marks",
    passingMarks: "Passing Marks",

    instructions: "IMPORTANT INSTRUCTIONS",
    candidateSignature: "Candidate Signature",
    principal: "Principal / Authorized Signature",
    issuedBy: "Issued By",

    schoolErp: "School ERP System",
    poweredBy: "Powered by",
    notSpecified: "Not specified",
  },

  so: {
    examination: "IMTIXAAN",
    examinationTicket: "TIKIDHKA IMTIXAANKA",
    studentInformation: "MACLUUMAADKA ARDAYGA",
    studentId: "ID-ga Ardayga",
    studentName: "Magaca Ardayga",
    class: "Fasalka",
    branch: "Laanta",
    gender: "Jinsiga",
    dateOfBirth: "Taariikhda Dhalashada",

    examInformation: "MACLUUMAADKA IMTIXAANKA",
    examinationName: "Imtixaan",
    subject: "Maaddada",
    date: "Taariikhda",
    time: "Waqtiga",
    duration: "Muddada",
    room: "Qolka",
    examCode: "Koodhka Imtixaanka",
    academicYear: "Sannad Dugsiyeedka",
    term: "Term",
    maxMarks: "Dhibcaha Ugu Badan",
    passingMarks: "Dhibcaha Gudubka",

    instructions: "TILMAAMAHA MUHIIMKA AH",
    candidateSignature: "Saxiixa Ardayga",
    principal: "Saxiixa Maamulaha / Mas'uulka",
    issuedBy: "Soo Saaray",

    schoolErp: "Nidaamka Maamulka Dugsiga",
    poweredBy: "Waxaa ku shaqeeya",
    notSpecified: "Lama cayimin",
  },

  am: {
    examination: "ፈተና",
    examinationTicket: "የፈተና መግቢያ ትኬት",
    studentInformation: "የተማሪ መረጃ",
    studentId: "የተማሪ መለያ",
    studentName: "የተማሪ ስም",
    class: "ክፍል",
    branch: "ቅርንጫፍ",
    gender: "ጾታ",
    dateOfBirth: "የትውልድ ቀን",

    examInformation: "የፈተና መረጃ",
    examinationName: "ፈተና",
    subject: "ትምህርት",
    date: "ቀን",
    time: "ሰዓት",
    duration: "የፈተና ጊዜ",
    room: "ክፍል",
    examCode: "የፈተና ኮድ",
    academicYear: "የትምህርት ዓመት",
    term: "ተርም",
    maxMarks: "ከፍተኛ ነጥብ",
    passingMarks: "የማለፊያ ነጥብ",

    instructions: "አስፈላጊ መመሪያዎች",
    candidateSignature: "የተማሪ ፊርማ",
    principal: "የዋና አስተዳዳሪ / የተፈቀደ ፊርማ",
    issuedBy: "የተሰጠው በ",

    schoolErp: "የትምህርት ቤት ERP ስርዓት",
    poweredBy: "የሚሰራው በ",
    notSpecified: "አልተገለጸም",
  },
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (
  value?: string | null,
  language: AppLanguage = "en"
) => {
  if (!value) return translations[language]?.notSpecified || translations.en.notSpecified;

  // Date-only values must be parsed as local calendar dates, not UTC dates,
  // otherwise some timezones can display the previous day.
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(String(value));
  const date = dateOnly
    ? (() => {
        const [year, month, day] = String(value).split("-").map(Number);
        return new Date(year, month - 1, day);
      })()
    : new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  try {
    // School documents use the Ethiopian calendar by default.
    // Gregorian remains available when the school setting explicitly requests it.
    const calendar =
      language === "am" || language === "so" || language === "en"
        ? "ethiopic"
        : "ethiopic";

    return new Intl.DateTimeFormat(
      language === "am" ? "am-ET" : language === "so" ? "en-ET" : "en-ET",
      {
        calendar,
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    ).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date);
    } catch {
      return value;
    }
  }
};

const formatTime = (value?: string | null) => {
  if (!value) return "";

  /*
   * Supports:
   * 08:30
   * 08:30:00
   * ISO datetime values
   */
  const normalized = value.length === 5 ? `${value}:00` : value;

  const date = new Date(`1970-01-01T${normalized}`);

  if (!Number.isNaN(date.getTime())) {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  return value;
};

const getStudentName = (
  student?: StudentWithRelations | null,
  fallback = "Student"
) => {
  if (!student) return fallback;

  const anyStudent = student as any;

  const fullName = [
    anyStudent.first_name,
    anyStudent.middle_name,
    anyStudent.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  if (fullName) return fullName;

  return (
    anyStudent.full_name ||
    anyStudent.name ||
    anyStudent.student_name ||
    fallback
  );
};

const getClassName = (
  classInfo?: SchoolClass | null,
  student?: StudentWithRelations | null
) => {
  const anyClass = classInfo as any;
  const anyStudent = student as any;

  const resolvedClass =
    anyClass ||
    anyStudent?.classInfo ||
    anyStudent?.class_info ||
    anyStudent?.classes ||
    anyStudent?.student_class?.classes ||
    anyStudent?.student_classes?.classes ||
    null;

  // For the ticket, "Class" is the numeric grade when it is available.
  // Example: grade=10, section=C -> Class 10.
  return (
    resolvedClass?.grade ??
    resolvedClass?.class_name?.match?.(/(?:grade|class)?\s*(\d{1,2})/i)?.[1] ??
    resolvedClass?.class_name ??
    anyStudent?.grade ??
    anyStudent?.class_name ??
    "—"
  );
};

const getBranchName = (
  branch?: SchoolBranch | null,
  student?: StudentWithRelations | null
) => {
  const anyBranch = branch as any;
  const anyStudent = student as any;

  const resolvedBranch =
    anyBranch ||
    anyStudent?.branchInfo ||
    anyStudent?.branch_info ||
    anyStudent?.school_branches ||
    anyStudent?.branch ||
    null;

  return (
    resolvedBranch?.branch_name ||
    resolvedBranch?.name ||
    anyStudent?.branch_name ||
    "—"
  );
};

const getSchoolAddress = (school?: SchoolInfo | null) => {
  if (!school) return "";

  const anySchool = school as any;

  return (
    anySchool.address ||
    anySchool.location ||
    anySchool.city ||
    anySchool.school_address ||
    ""
  );
};

const getGender = (student?: StudentWithRelations | null) => {
  const value =
    (student as any)?.gender ||
    (student as any)?.sex ||
    "";

  if (!value) return "—";

  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

/* =========================================================
   SMALL UI COMPONENTS
========================================================= */

interface FieldProps {
  label: string;
  value?: React.ReactNode;
  highlight?: boolean;
}

const Field: React.FC<FieldProps> = ({
  label,
  value,
  highlight = false,
}) => {
  return (
    <div className={`et-field ${highlight ? "et-field-highlight" : ""}`}>
      <div className="et-field-label">{label}</div>
      <div className="et-field-value">{value || "—"}</div>
    </div>
  );
};

interface InfoCardProps {
  label: string;
  value?: React.ReactNode;
  icon?: React.ReactNode;
  highlight?: boolean;
}

const InfoCard: React.FC<InfoCardProps> = ({
  label,
  value,
  icon,
  highlight = false,
}) => {
  return (
    <div className={`et-info-card ${highlight ? "et-info-highlight" : ""}`}>
      <div className="et-info-top">
        {icon && <span className="et-info-icon">{icon}</span>}
        <span className="et-info-label">{label}</span>
      </div>

      <div className="et-info-value">{value || "—"}</div>
    </div>
  );
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

const ExamTicket: React.FC<ExamTicketProps> = ({
  student,
  school,
  branch,
  exam,
  classInfo,
  language,
  theme,
  qrData,
}) => {
  const activeLanguage: AppLanguage = language || "en";
  const activeTheme: AppTheme = theme || "light";
  const t = translations[activeLanguage] || translations.en;

  const anyStudent = student as any;
  const anySchool = school as any;
  const anyBranch = branch as any;
  const anyExam = exam as any;
  const anyClass = classInfo as any;

  /* -------------------------------------------------------
     STUDENT DATA
  ------------------------------------------------------- */

  const studentName = getStudentName(student, t.studentName);

  const studentId =
    anyStudent?.admission_number ||
    anyStudent?.student_id ||
    anyStudent?.registration_number ||
    anyStudent?.id?.slice?.(0, 12)?.toUpperCase() ||
    "—";

  const resolvedClassInfo =
    classInfo ||
    anyStudent?.classInfo ||
    anyStudent?.class_info ||
    anyStudent?.classes ||
    anyStudent?.student_class?.classes ||
    anyStudent?.student_classes?.classes ||
    null;

  const resolvedBranch =
    branch ||
    anyStudent?.branchInfo ||
    anyStudent?.branch_info ||
    anyStudent?.school_branches ||
    anyStudent?.branch ||
    null;

  const className = getClassName(resolvedClassInfo, student);
  const branchName = getBranchName(resolvedBranch, student);

  const gender = getGender(student);

  const dateOfBirth =
    anyStudent?.date_of_birth ||
    anyStudent?.dob ||
    anyStudent?.birth_date ||
    null;

  const studentPhoto =
    anyStudent?.photo_url ||
    anyStudent?.photo ||
    anyStudent?.profile_image ||
    anyStudent?.avatar_url ||
    "";

  /* -------------------------------------------------------
     SCHOOL DATA
  ------------------------------------------------------- */

  const schoolName =
    anySchool?.school_name ||
    anySchool?.name ||
    anySchool?.business_name ||
    "School Name";

  const schoolLogo =
    anySchool?.logo_url ||
    anySchool?.logo ||
    anySchool?.school_logo ||
    "";

  const schoolAddress = getSchoolAddress(school);

  const schoolPhone =
    anySchool?.phone ||
    anySchool?.phone_number ||
    "";

  const schoolEmail =
    anySchool?.email ||
    "";

  /* -------------------------------------------------------
     EXAM DATA
  ------------------------------------------------------- */

  const examName =
    anyExam?.exam_name ||
    anyExam?.name ||
    anyExam?.examination_name ||
    t.examination;

  const subject =
    anyExam?.subject_name ||
    anyExam?.subjects?.subject_name ||
    anyExam?.subjects?.name ||
    anyExam?.subject ||
    "—";

  // The exams table stores these values directly.
  const examDate =
    anyExam?.exam_date ||
    anyExam?.date ||
    anyExam?.scheduled_date ||
    null;

  const startTime =
    anyExam?.start_time ||
    anyExam?.time_start ||
    "";

  const endTime =
    anyExam?.end_time ||
    anyExam?.time_end ||
    "";

  const formattedStart = formatTime(startTime);
  const formattedEnd = formatTime(endTime);

  const time =
    formattedStart && formattedEnd
      ? `${formattedStart} – ${formattedEnd}`
      : formattedStart || formattedEnd || "—";

  const duration =
    anyExam?.duration_minutes ??
    anyExam?.duration ??
    anyExam?.exam_duration ??
    "—";

  const formattedDuration =
    typeof duration === "number"
      ? `${duration} min`
      : duration || "—";

  const room =
    anyExam?.room ||
    anyExam?.room_number ||
    anyExam?.exam_room ||
    anyClass?.room ||
    "—";

  const examCode =
    anyExam?.exam_code ||
    anyExam?.code ||
    "—";

  const academicYear =
    anyExam?.academic_year ||
    anyExam?.academicYear ||
    anyExam?.school_year ||
    "—";

  const term =
    anyExam?.term ||
    anyExam?.semester ||
    "—";

  const maxMarks =
    anyExam?.max_marks ??
    anyExam?.maximum_marks ??
    anyExam?.total_marks ??
    "—";

  const passingMarks =
    anyExam?.passing_marks ??
    anyExam?.pass_marks ??
    "—";

  const instructions =
    anyExam?.instructions ||
    anyExam?.exam_instructions ||
    "";

  /* -------------------------------------------------------
     DATE
  ------------------------------------------------------- */

  const examTicketSettings = {
    showLogo: true,
    showQrCode: false,
    showStudentPhoto: true,
    primaryColor: "#2563EB",
    primaryDarkColor: "#1D4ED8",
    accentColor: "#3B82F6",
    borderColor: "#CFE0FA",
    fontColor: "#0F172A",
    backgroundColor: "#FFFFFF",
    ...(anySchool?.exam_ticket_settings || anySchool?.school_settings?.exam_ticket_settings || {}),
  };

  const showLogo = examTicketSettings.showLogo !== false;
  const showStudentPhoto = examTicketSettings.showStudentPhoto !== false;
  const showQrCode = examTicketSettings.showQrCode === true;

  /* -------------------------------------------------------
     ISSUED DATE
  ------------------------------------------------------- */

  const currentIssuedDate = formatDate(
    anyExam?.created_at || new Date().toISOString(),
    activeLanguage
  );
  return (
    <>
      <style>{`
        /* =====================================================
           MAAMULX EXAM TICKET
           EXACT A5 — 148mm × 210mm
        ===================================================== */

        .exam-ticket,
        .exam-ticket * {
          box-sizing: border-box;
        }

        .exam-ticket {
          --et-primary: ${examTicketSettings.primaryColor};
          --et-primary-dark: ${examTicketSettings.primaryDarkColor};
          --et-accent: ${examTicketSettings.accentColor};
          --et-border: ${examTicketSettings.borderColor};
          --et-text: ${examTicketSettings.fontColor};
          --et-bg: ${examTicketSettings.backgroundColor};

          --et-primary-soft: color-mix(in srgb, var(--et-primary) 12%, var(--et-bg));
          --et-primary-soft-2: color-mix(in srgb, var(--et-primary) 7%, var(--et-bg));
          --et-muted: color-mix(in srgb, var(--et-text) 58%, var(--et-bg));
          --et-border-soft: color-mix(in srgb, var(--et-border) 62%, var(--et-bg));
          --et-section: color-mix(in srgb, var(--et-bg) 94%, var(--et-text));

          position: relative;

          width: 148mm;
          height: 210mm;
          min-width: 148mm;
          max-width: 148mm;
          min-height: 210mm;
          max-height: 210mm;

          margin: 0 auto;
          padding: 0;

          overflow: hidden;

          background: var(--et-bg);
          color: var(--et-text);

          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;

          font-size: 8px;
          line-height: 1.25;

          border: 0.35mm solid #cbd5e1;
          border-radius: 3.5mm;

          box-shadow:
            0 12px 35px rgba(15, 23, 42, 0.14);

          isolation: isolate;
        }

        

        /* =====================================================
           TOP ACCENT
        ===================================================== */

        .exam-ticket-accent {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;

          height: 2.1mm;

          background:
            linear-gradient(
              90deg,
              #2563EB 0%,
              #3B82F6 50%,
              #1D4ED8 100%
            );

          z-index: 10;
        }

        /* =====================================================
           HEADER
        ===================================================== */

        .exam-ticket-header {
          height: 35mm;

          padding:
            6mm
            6.5mm
            4.5mm
            6.5mm;

          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4mm;

          border-bottom: 0.35mm solid var(--et-border);

          background:
            linear-gradient(
              135deg,
              var(--et-primary-soft-2) 0%,
              var(--et-bg) 75%
            );

          position: relative;
        }

        

        .et-header-left {
          min-width: 0;
          flex: 1;

          display: flex;
          align-items: center;
          gap: 4mm;
        }

        .et-logo {
          width: 24mm;
          height: 24mm;

          flex: 0 0 24mm;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 4mm;

          background: #ffffff;

          border: 0.45mm solid rgba(37, 99, 235, 0.35);

          box-shadow:
            0 3px 12px rgba(37, 99, 235, 0.13);

          overflow: hidden;
        }

        

        .et-logo img {
          width: 88%;
          height: 88%;

          object-fit: contain;

          display: block;
        }

        .et-logo-placeholder {
          width: 100%;
          height: 100%;

          display: flex;
          align-items: center;
          justify-content: center;

          font-size: 18px;
          font-weight: 900;

          letter-spacing: -0.05em;

          color: #ffffff;

          background:
            linear-gradient(
              135deg,
              #2563EB,
              #1D4ED8
            );

          text-shadow:
            0 2px 6px rgba(0, 0, 0, 0.18);
        }

        .et-school-meta {
          min-width: 0;
          flex: 1;
        }

        .et-school-name {
          margin: 0;

          color: var(--et-text);

          font-size: 15px;
          line-height: 1.12;
          font-weight: 900;

          letter-spacing: -0.025em;

          max-width: 72mm;

          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;

          overflow: hidden;
        }

        .et-school-address {
          margin-top: 1.5mm;

          color: var(--et-muted);

          font-size: 7.2px;
          line-height: 1.35;

          max-width: 75mm;

          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;

          overflow: hidden;
        }

        .et-school-contact {
          margin-top: 1.1mm;

          color: var(--et-muted);

          font-size: 6.7px;

          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;

          max-width: 76mm;
        }

        .et-header-badge {
          width: 25mm;
          min-width: 25mm;

          align-self: stretch;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          gap: 1.5mm;

          border-left: 0.35mm solid var(--et-border);

          padding-left: 4mm;
        }

        .et-header-badge-icon {
          width: 11mm;
          height: 11mm;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 50%;

          background:
            linear-gradient(
              135deg,
              #2563EB,
              #1D4ED8
            );

          color: white;

          font-size: 12px;
          font-weight: 900;

          box-shadow:
            0 4px 12px rgba(37, 99, 235, 0.25);
        }

        .et-header-badge-title {
          color: var(--et-primary-dark);

          font-size: 6.7px;
          font-weight: 900;

          letter-spacing: 0.11em;
          text-transform: uppercase;

          text-align: center;
        }

        

        /* =====================================================
           TITLE BAND
        ===================================================== */

        .exam-ticket-title {
          height: 17mm;

          padding: 2.8mm 6.5mm;

          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 4mm;

          background: var(--et-primary);

          color: #ffffff;

          position: relative;
          overflow: hidden;
        }

        .exam-ticket-title::before {
          content: "";

          position: absolute;

          width: 48mm;
          height: 48mm;

          right: -20mm;
          top: -30mm;

          border-radius: 50%;

          border: 7mm solid rgba(255,255,255,0.09);
        }

        .exam-ticket-title::after {
          content: "";

          position: absolute;

          width: 30mm;
          height: 30mm;

          left: -18mm;
          bottom: -21mm;

          border-radius: 50%;

          background: rgba(255,255,255,0.07);
        }

        .et-title-content {
          min-width: 0;
          position: relative;
          z-index: 2;
        }

        .et-title-label {
          font-size: 6.2px;

          font-weight: 800;

          letter-spacing: 0.16em;

          opacity: 0.9;

          text-transform: uppercase;
        }

        .et-exam-name {
          margin-top: 0.8mm;

          font-size: 13px;

          line-height: 1.1;

          font-weight: 900;

          letter-spacing: -0.015em;

          max-width: 86mm;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        .et-exam-code {
          position: relative;
          z-index: 2;

          min-width: 25mm;

          padding: 2mm 2.5mm;

          border-radius: 2.5mm;

          background: rgba(255,255,255,0.16);

          border: 0.3mm solid rgba(255,255,255,0.25);

          text-align: center;

          backdrop-filter: blur(5px);
        }

        .et-exam-code-label {
          font-size: 5.4px;

          font-weight: 700;

          opacity: 0.82;

          text-transform: uppercase;

          letter-spacing: 0.08em;
        }

        .et-exam-code-value {
          margin-top: 0.8mm;

          font-size: 8px;

          font-weight: 900;

          letter-spacing: 0.03em;
        }

        .et-qr {
          width: 18mm;
          min-width: 18mm;
          height: 18mm;
          padding: 1.2mm;
          border: 0.3mm solid var(--et-border);
          border-radius: 2mm;
          background: var(--et-bg);
          color: var(--et-text);
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          overflow: hidden;
        }

        .et-qr-text {
          font-size: 4.4px;
          line-height: 1.1;
          font-weight: 800;
          word-break: break-all;
          max-height: 100%;
          overflow: hidden;
        }

        /* =====================================================
           BODY
        ===================================================== */

        .exam-ticket-body {
          height: calc(
            210mm - 35mm - 17mm - 10mm
          );

          padding:
            4mm
            6.5mm
            3mm
            6.5mm;

          display: flex;
          flex-direction: column;

          gap: 3mm;

          overflow: hidden;
        }

        /* =====================================================
           SECTION
        ===================================================== */

        .et-section {
          flex: 0 0 auto;

          min-width: 0;

          border:
            0.3mm solid
            var(--et-border-soft);

          border-radius: 3mm;

          background: var(--et-bg);

          overflow: hidden;
        }

        .et-section-heading {
          min-height: 8mm;

          padding:
            2mm
            3mm;

          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 3mm;

          background:
            linear-gradient(
              90deg,
              var(--et-primary-soft),
              transparent
            );

          border-bottom:
            0.3mm solid
            var(--et-border-soft);
        }

        .et-section-heading-left {
          display: flex;
          align-items: center;
          gap: 2mm;

          min-width: 0;
        }

        .et-section-dot {
          width: 4.5mm;
          height: 4.5mm;

          flex: 0 0 4.5mm;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 1.5mm;

          background: var(--et-primary);

          color: white;

          font-size: 7px;
          font-weight: 900;

          box-shadow:
            0 2px 7px rgba(37, 99, 235, 0.2);
        }

        .et-section-title {
          color: var(--et-text);

          font-size: 7.4px;

          font-weight: 900;

          letter-spacing: 0.075em;

          text-transform: uppercase;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        .et-section-subtitle {
          color: var(--et-muted);

          font-size: 6px;

          font-weight: 600;

          white-space: nowrap;
        }

        /* =====================================================
           STUDENT SECTION
        ===================================================== */

        .et-student-content {
          min-height: 29mm;

          padding: 3mm;

          display: grid;

          grid-template-columns: 25mm 1fr;

          gap: 3mm;
        }

        .et-photo-wrap {
          width: 25mm;
          height: 25mm;

          padding: 0.8mm;

          border:
            0.35mm solid
            rgba(37, 99, 235, 0.38);

          border-radius: 2.8mm;

          background: var(--et-primary-soft);

          overflow: hidden;

          position: relative;
        }

        .et-photo {
          width: 100%;
          height: 100%;

          display: block;

          object-fit: cover;

          border-radius: 2mm;

          background: #e2e8f0;
        }

        .et-photo-placeholder {
          width: 100%;
          height: 100%;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 2mm;

          color: var(--et-primary-dark);

          background:
            linear-gradient(
              145deg,
              #DBEAFE,
              #BFDBFE
            );

          font-size: 20px;
          font-weight: 900;
        }

        

        .et-student-fields {
          min-width: 0;

          display: grid;

          grid-template-columns:
            repeat(2, minmax(0, 1fr));

          gap: 2.2mm;
        }

        .et-field {
          min-width: 0;

          padding:
            1.7mm
            2mm;

          min-height: 9mm;

          border:
            0.3mm solid
            var(--et-border-soft);

          border-radius: 2mm;

          background: var(--et-section);

          overflow: hidden;
        }

        .et-field-highlight {
          border-color:
            rgba(37, 99, 235, 0.3);

          background:
            var(--et-primary-soft-2);
        }

        .et-field-label {
          color: var(--et-muted);

          font-size: 5.6px;

          font-weight: 800;

          letter-spacing: 0.05em;

          text-transform: uppercase;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        .et-field-value {
          margin-top: 0.8mm;

          color: var(--et-text);

          font-size: 7.5px;

          line-height: 1.15;

          font-weight: 800;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        .et-field-highlight .et-field-value {
          color: var(--et-primary-dark);
        }

        

        /* =====================================================
           EXAM INFORMATION GRID
        ===================================================== */

        .et-exam-content {
          padding: 3mm;

          display: grid;

          grid-template-columns:
            repeat(4, minmax(0, 1fr));

          gap: 2mm;
        }

        .et-info-card {
          min-width: 0;

          min-height: 14mm;

          padding:
            1.7mm
            1.9mm;

          border:
            0.3mm solid
            var(--et-border-soft);

          border-radius: 2mm;

          background: var(--et-section);

          overflow: hidden;
        }

        .et-info-highlight {
          border-color:
            rgba(37, 99, 235, 0.35);

          background:
            var(--et-primary-soft-2);
        }

        .et-info-top {
          display: flex;
          align-items: center;

          gap: 1mm;

          min-width: 0;
        }

        .et-info-icon {
          color: var(--et-primary);

          font-size: 6px;
        }

        .et-info-label {
          min-width: 0;

          color: var(--et-muted);

          font-size: 5.3px;

          font-weight: 800;

          letter-spacing: 0.025em;

          text-transform: uppercase;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        .et-info-value {
          margin-top: 1.1mm;

          color: var(--et-text);

          font-size: 7px;

          line-height: 1.15;

          font-weight: 850;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        .et-info-highlight .et-info-value {
          color: var(--et-primary-dark);
        }

        

        /* =====================================================
           INSTRUCTIONS
        ===================================================== */

        .et-instructions {
          flex: 0 0 auto;

          padding:
            2.5mm
            3mm;

          border:
            0.3mm solid
            rgba(37, 99, 235, 0.28);

          border-radius: 2.5mm;

          background:
            linear-gradient(
              135deg,
              var(--et-primary-soft),
              var(--et-primary-soft-2)
            );
        }

        .et-instructions-title {
          display: flex;
          align-items: center;
          gap: 1.7mm;

          color: var(--et-primary-dark);

          font-size: 6.4px;

          font-weight: 900;

          letter-spacing: 0.08em;

          text-transform: uppercase;
        }

        

        .et-instructions-list {
          margin:
            1.5mm
            0
            0
            4mm;

          padding: 0;

          color: var(--et-text);

          font-size: 6.4px;

          line-height: 1.35;
        }

        .et-instructions-list li {
          margin-bottom: 0.7mm;
        }

        .et-instructions-list li:last-child {
          margin-bottom: 0;
        }

        /* =====================================================
           SIGNATURES
        ===================================================== */

        .et-signatures {
          flex: 1 1 auto;

          min-height: 17mm;

          display: grid;

          grid-template-columns:
            repeat(2, minmax(0, 1fr));

          gap: 5mm;

          align-items: end;

          padding:
            0
            3mm;
        }

        .et-signature-box {
          min-width: 0;

          text-align: center;

          padding-top: 6mm;

          position: relative;
        }

        .et-signature-line {
          height: 0;

          border-top:
            0.35mm solid
            var(--et-text);

          margin-bottom: 1.5mm;
        }

        .et-signature-label {
          color: var(--et-text);

          font-size: 6px;

          font-weight: 800;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        .et-signature-date {
          margin-top: 0.8mm;

          color: var(--et-muted);

          font-size: 5.3px;
        }

        /* =====================================================
           FOOTER
        ===================================================== */

        .exam-ticket-footer {
          height: 10mm;

          padding:
            2.3mm
            6.5mm;

          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 4mm;

          border-top:
            0.3mm solid
            var(--et-border);

          background:
            var(--et-primary-soft-2);

          color: var(--et-muted);
        }

        .et-footer-left {
          min-width: 0;

          display: flex;
          align-items: center;

          gap: 1.5mm;
        }

        .et-footer-brand {
          color: var(--et-primary-dark);

          font-size: 7px;

          font-weight: 900;
        }

        

        .et-footer-divider {
          opacity: 0.45;
        }

        .et-footer-system {
          font-size: 6px;

          font-weight: 700;

          white-space: nowrap;
        }

        .et-footer-right {
          font-size: 5.5px;

          font-weight: 600;

          white-space: nowrap;

          text-align: right;
        }

        /* =====================================================
           SCREEN RESPONSIVE PREVIEW
           NOTE:
           Print remains exact A5.
        ===================================================== */

        @media screen and (max-width: 700px) {
          .exam-ticket {
            transform-origin: top center;
            box-shadow:
              0 8px 25px rgba(15, 23, 42, 0.12);
          }
        }

        /* =====================================================
           PRINT
        ===================================================== */

        @page {
          size: A5 portrait;
          margin: 0;
        }

        @media print {
          html,
          body {
            width: 148mm !important;
            height: 210mm !important;

            margin: 0 !important;
            padding: 0 !important;

            background: #ffffff !important;
          }

          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .exam-ticket {
            width: 148mm !important;
            height: 210mm !important;

            min-width: 148mm !important;
            max-width: 148mm !important;

            min-height: 210mm !important;
            max-height: 210mm !important;

            margin: 0 !important;

            border: 0 !important;
            border-radius: 0 !important;

            box-shadow: none !important;

            overflow: hidden !important;

            page-break-after: always;
            break-after: page;

            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .exam-ticket:last-child {
            page-break-after: auto;
            break-after: auto;
          }
        }
      `}</style>

      <div
        className="exam-ticket"
        data-theme={activeTheme}
        data-language={activeLanguage}
      >
        {/* =====================================================
            TOP ACCENT
        ===================================================== */}

        <div className="exam-ticket-accent" />

        {/* =====================================================
            HEADER
        ===================================================== */}

        <header className="exam-ticket-header">
          <div className="et-header-left">
            <div className="et-logo">
              {showLogo && schoolLogo ? (
                <img
                  src={schoolLogo}
                  alt={schoolName}
                />
              ) : (
                <div className="et-logo-placeholder">
                  MX
                </div>
              )}
            </div>

            <div className="et-school-meta">
              <h1 className="et-school-name">
                {schoolName}
              </h1>

              {schoolAddress && (
                <div className="et-school-address">
                  {schoolAddress}
                </div>
              )}

              {(schoolPhone || schoolEmail) && (
                <div className="et-school-contact">
                  {schoolPhone && `Tel: ${schoolPhone}`}
                  {schoolPhone && schoolEmail && "  •  "}
                  {schoolEmail && schoolEmail}
                </div>
              )}
            </div>
          </div>

          <div className="et-header-badge">
            <div className="et-header-badge-icon">
              ✓
            </div>

            <div className="et-header-badge-title">
              {t.examination}
            </div>
          </div>
        </header>

        {/* =====================================================
            EXAM TITLE
        ===================================================== */}

        <section className="exam-ticket-title">
          <div className="et-title-content">
            <div className="et-title-label">
              {t.examinationTicket}
            </div>

            <div className="et-exam-name">
              {examName}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "2mm", position: "relative", zIndex: 2 }}>
            {examCode && (
              <div className="et-exam-code">
                <div className="et-exam-code-label">
                  {t.examCode}
                </div>

                <div className="et-exam-code-value">
                  {examCode}
                </div>
              </div>
            )}

            {showQrCode && qrData && (
              <div className="et-qr" aria-label="QR data">
                <div className="et-qr-text">
                  {String(qrData).slice(0, 120)}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* =====================================================
            BODY
        ===================================================== */}

        <main className="exam-ticket-body">
          {/* ===================================================
              STUDENT INFORMATION
          =================================================== */}

          <section className="et-section">
            <div className="et-section-heading">
              <div className="et-section-heading-left">
                <div className="et-section-dot">
                  01
                </div>

                <div className="et-section-title">
                  {t.studentInformation}
                </div>
              </div>

              <div className="et-section-subtitle">
                {studentId}
              </div>
            </div>

            <div className="et-student-content">
              <div className="et-photo-wrap">
                {showStudentPhoto && studentPhoto ? (
                  <img
                    className="et-photo"
                    src={studentPhoto}
                    alt={studentName}
                  />
                ) : (
                  <div className="et-photo-placeholder">
                    {studentName
                      .split(" ")
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part.charAt(0))
                      .join("")
                      .toUpperCase() || "ST"}
                  </div>
                )}
              </div>

              <div className="et-student-fields">
                <Field
                  label={t.studentName}
                  value={studentName}
                  highlight
                />

                <Field
                  label={t.studentId}
                  value={studentId}
                  highlight
                />

                <Field
                  label={t.class}
                  value={className}
                />

                <Field
                  label={t.branch}
                  value={
                    branchName ||
                    anyBranch?.branch_name ||
                    "—"
                  }
                />

                <Field
                  label={t.gender}
                  value={gender}
                />

                <Field
                  label={t.dateOfBirth}
                  value={formatDate(
                    dateOfBirth,
                    activeLanguage
)}
                />
              </div>
            </div>
          </section>

          {/* ===================================================
              EXAM INFORMATION
          =================================================== */}

          <section className="et-section">
            <div className="et-section-heading">
              <div className="et-section-heading-left">
                <div className="et-section-dot">
                  02
                </div>

                <div className="et-section-title">
                  {t.examInformation}
                </div>
              </div>

              <div className="et-section-subtitle">
                {academicYear}
              </div>
            </div>

            <div className="et-exam-content">
              <InfoCard
                label={t.examinationName}
                value={examName}
                highlight
              />

              <InfoCard
                label={t.subject}
                value={subject}
                highlight
              />

              <InfoCard
                label={t.date}
                value={formatDate(
                  examDate,
                  activeLanguage
)}
              />

              <InfoCard
                label={t.time}
                value={time}
                highlight
              />

              <InfoCard
                label={t.duration}
                value={formattedDuration}
              />

              <InfoCard
                label={t.room}
                value={room}
                highlight
              />

              <InfoCard
                label={t.examCode}
                value={examCode || "—"}
              />

              <InfoCard
                label={t.academicYear}
                value={academicYear}
              />

              <InfoCard
                label={t.term}
                value={term}
              />

              <InfoCard
                label={t.maxMarks}
                value={maxMarks}
              />

              <InfoCard
                label={t.passingMarks}
                value={passingMarks}
                highlight
              />

              <InfoCard
                label={t.issuedBy}
                value={
                  anyExam?.created_by_name ||
                  anyExam?.created_by ||
                  "—"
                }
              />
            </div>
          </section>

          {/* ===================================================
              INSTRUCTIONS
          =================================================== */}

          {instructions && (
            <section className="et-instructions">
              <div className="et-instructions-title">
                <span>!</span>
                <span>{t.instructions}</span>
              </div>

              <ul className="et-instructions-list">
                {Array.isArray(instructions)
                  ? instructions
                      .slice(0, 4)
                      .map(
                        (
                          instruction: string,
                          index: number
                        ) => (
                          <li key={index}>
                            {instruction}
                          </li>
                        )
                      )
                  : String(instructions)
                      .split(/\n|•/)
                      .map((item) => item.trim())
                      .filter(Boolean)
                      .slice(0, 4)
                      .map(
                        (
                          instruction,
                          index
                        ) => (
                          <li key={index}>
                            {instruction}
                          </li>
                        )
                      )}
              </ul>
            </section>
          )}

          {/* ===================================================
              SIGNATURES
          =================================================== */}

          <div className="et-signatures">
            <div className="et-signature-box">
              <div className="et-signature-line" />

              <div className="et-signature-label">
                {t.candidateSignature}
              </div>

              <div className="et-signature-date">
                {formatDate(
                  examDate,
                  activeLanguage
)}
              </div>
            </div>

            <div className="et-signature-box">
              <div className="et-signature-line" />

              <div className="et-signature-label">
                {t.principal}
              </div>

              <div className="et-signature-date">
                {t.issuedBy}:{" "}
                {currentIssuedDate}
              </div>
            </div>
          </div>
        </main>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer className="exam-ticket-footer">
          <div className="et-footer-left">
            <span className="et-footer-brand">
              MaamulX
            </span>

            <span className="et-footer-divider">
              •
            </span>

            <span className="et-footer-system">
              {t.schoolErp}
            </span>
          </div>

          <div className="et-footer-right">
            {t.poweredBy} MaamulX
          </div>
        </footer>
      </div>
    </>
  );
};

export default ExamTicket;

