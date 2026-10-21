import React, { useId } from "react";
import type { StudentIdCardProps } from "./admissionTypes";

/* =========================================================
   HELPERS
========================================================= */

const ETHIOPIAN_MONTHS = [
  "Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit",
  "Megabit", "Miyazya", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume",
] as const;

const formatEthiopianDate = (date?: string | null) => {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;

  // UTC prevents Supabase timestamps from shifting the displayed date.
  const year = parsed.getUTCFullYear();
  const month = parsed.getUTCMonth() + 1;
  const day = parsed.getUTCDate();

  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  const jdn =
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

  const ethiopianYear =
    Math.floor((4 * (jdn - 1723856) + 1463) / 1461);

  const newYearJdn =
    1723856 +
    365 * (ethiopianYear - 1) +
    Math.floor((ethiopianYear - 1) / 4);

  const ethiopianMonth =
    Math.floor((jdn - newYearJdn) / 30) + 1;

  const ethiopianDay =
    jdn - newYearJdn - (ethiopianMonth - 1) * 30 + 1;

  const monthName = ETHIOPIAN_MONTHS[ethiopianMonth - 1] || "";

  return `${String(ethiopianDay).padStart(2, "0")} ${monthName} ${ethiopianYear}`;
};

const getStudentName = (student: StudentWithRelations) => {
  const name = [
    student.first_name,
    student.second_name,
    student.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  return name || "Student";
};

const getClassName = (
  classInfo?: SchoolClass | null
) => {
  return classInfo?.class_name?.trim() || "—";
};

const getGrade = (
  classInfo?: SchoolClass | null
) => {
  if (!classInfo) return "—";
  // Qaado qiimaha grade-ka ama class_name
  const rawGrade = classInfo.grade?.trim() || classInfo.name?.trim() || "";
  if (!rawGrade) return "—";
  // Regular Expression si loo soo saaro nambarka kaliya (msh: "Grade 10C" ama "10C" -> "10")
  const match = rawGrade.match(/\d+/);
  return match ? match[0] : rawGrade;
};

const getGender = (
  student: StudentWithRelations
) => {
  return student.gender?.trim() || "—";
};

const getSchoolAddress = (
  school: SchoolInfo
) => {
  return [
    school.city,
    school.address,
    school.country,
  ]
    .filter(Boolean)
    .join(", ");
};

const getQrUrl = (studentId: string) => {
  return (
    "https://api.qrserver.com/v1/create-qr-code/" +
    `?size=180x180&margin=0&data=${encodeURIComponent(
      studentId
    )}`
  );
};

/* =========================================================
   ID CARD COLORS
   Each school can customize these from school_settings.
   Defaults preserve the original MaamulX design.
========================================================= */

const getIdCardColors = (school: StudentIdCardProps["school"]) => ({
  primaryColor:
    school.id_card_settings?.primaryColor || "#2563EB",

  primaryDarkColor:
    school.id_card_settings?.primaryDarkColor || "#1E3A8A",

  primaryLightColor:
    school.id_card_settings?.primaryLightColor || "#3B82F6",

  accentColor:
    school.id_card_settings?.accentColor || "#3B82F6",

  borderColor:
    school.id_card_settings?.borderColor || "#CFE0FA",

  fontColor:
    school.id_card_settings?.fontColor || "#123B78",

  mutedColor:
    school.id_card_settings?.mutedColor || "var(--mx-muted)",

  footerColor:
    school.id_card_settings?.footerColor || "#06285A",

  backgroundColor:
    school.id_card_settings?.backgroundColor || "#FFFFFF",
});

/* =========================================================
   COMPONENT
========================================================= */

export default function StudentIdCard({
  student,
  school,
  classInfo,
}: StudentIdCardProps) {
  /*
   * useId prevents SVG gradient ID conflicts when
   * multiple student cards are rendered together.
   */
  const reactId = useId();

  const prefix = `student-card-${reactId.replace(
    /:/g,
    ""
  )}`;

  const cornerTL = `${prefix}-cornerTL`;
  const cornerTR = `${prefix}-cornerTR`;
  const leftWave = `${prefix}-leftWave`;
  const rightWave = `${prefix}-rightWave`;
  const glow = `${prefix}-glow`;

  /* =======================================================
     DYNAMIC DATA
  ======================================================= */

  const studentName = getStudentName(student);

  const studentId =
    student.admission_number?.trim() ||
    student.id.slice(0, 12).toUpperCase();

  const studentClass = getClassName(classInfo);
  const studentGrade = getGrade(classInfo);
  const studentGender = getGender(student);

  const schoolAddress =
    getSchoolAddress(school) ||
    "Jigjiga, Somali Region, Ethiopia";

  const photoUrl =
    student.photo_url?.trim() || "";

  // Dedicated issue date. Falls back to the existing admission date
  // for older students until issue_date is populated.
  const issueDate =
    (student as StudentWithRelations & { issue_date?: string | null })
      .issue_date ||
    student.admission_date ||
    student.created_at ||
    null;

  const qrUrl = getQrUrl(studentId);

  const idCardColors = getIdCardColors(school);

  return (
    <>
      {/* ===================================================
          INTERNAL CSS
      =================================================== */}

      <style>{`
        /* =================================================
           MAAMULX STUDENT ID CARD
           NO TAILWIND
           NO EXTERNAL CSS REQUIRED
        ================================================= */

        .mx-student-id-card,
        .mx-student-id-card * {
          box-sizing: border-box;
        }

        .mx-student-id-card {
          --mx-primary: ${idCardColors.primaryColor};
          --mx-primary-dark: ${idCardColors.primaryDarkColor};
          --mx-primary-light: ${idCardColors.primaryLightColor};
          --mx-accent: ${idCardColors.accentColor};
          --mx-border: ${idCardColors.borderColor};
          --mx-font: ${idCardColors.fontColor};
          --mx-muted: ${idCardColors.mutedColor};
          --mx-footer: ${idCardColors.footerColor};
          --mx-background: ${idCardColors.backgroundColor};

          position: relative;

          width: 430px;
          height: 705px;

          min-width: 430px;
          max-width: 430px;

          min-height: 705px;
          max-height: 705px;

          background: var(--mx-background);

          border-radius: 30px;
          border: 1px solid var(--mx-border);

          box-shadow:
            0 25px 50px -18px
            rgba(15, 23, 42, 0.45);

          overflow: hidden;

          font-family:
            "Manrope",
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;

          color: var(--mx-font);

          isolation: isolate;

          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        /* =================================================
           BACKGROUND SVG
        ================================================= */

        .mx-student-id-card .mx-card-bg {
          position: absolute;

          inset: 0;

          width: 100%;
          height: 100%;

          z-index: 0;

          pointer-events: none;
        }

        /* =================================================
           LANYARD HOLE
        ================================================= */

        .mx-student-id-card .mx-lanyard-hole {
          position: absolute;

          top: 16px;
          left: 50%;

          transform: translateX(-50%);

          width: 78px;
          height: 16px;

          border-radius: 999px;

          background: #f1f5f9;

          border: 1px solid #cbd5e1;

          box-shadow:
            inset 0 1px 3px
            rgba(0, 0, 0, 0.25);

          z-index: 30;
        }

        /* =================================================
           CONTENT
        ================================================= */

        .mx-student-id-card .mx-content {
          position: relative;

          z-index: 10;

          width: 100%;
          height: 100%;
        }

        /* =================================================
           HEADER
        ================================================= */

        .mx-student-id-card .mx-header {
          position: absolute;

          top: 42px;
          left: 26px;
          right: 26px;

          display: flex;

          align-items: center;
          justify-content: flex-start;

          gap: 12px;
        }

        .mx-student-id-card .mx-logo-box {
          flex-shrink: 0;

          width: 84px;
          height: 84px;

          border-radius: 18px;

          background: var(--mx-background);

          border: 3px solid
            var(--mx-primary);

          box-shadow:
            0 8px 16px
            rgba(29, 78, 216, 0.22);

          display: flex;

          align-items: center;
          justify-content: center;

          overflow: hidden;
        }

        .mx-student-id-card
          .mx-logo-box
          img {
          width: 100%;
          height: 100%;

          object-fit: contain;

          display: block;
        }

        .mx-student-id-card
          .mx-logo-box
          svg {
          width: 46px;
          height: 46px;
        }

        .mx-student-id-card .mx-header-text {
          min-width: 0;
          overflow: hidden;
        }

        .mx-student-id-card .mx-school-name {
          margin: 0;

          font-size: 26px;

          line-height: 1;

          font-weight: 800;

          letter-spacing: -0.02em;

          text-transform: uppercase;

          color: var(--mx-font);

          white-space: nowrap;

          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mx-student-id-card .mx-school-tagline {
          margin: 5px 0 0;

          font-size: 13px;

          font-weight: 700;

          color: var(--mx-primary);

          white-space: nowrap;
        }

        .mx-student-id-card .mx-header-rule {
          height: 2px;

          background: var(--mx-accent);

          margin: 6px 0;
        }

        .mx-student-id-card .mx-school-address {
          margin: 0;

          font-size: 10.5px;

          font-weight: 600;

          color: var(--mx-muted);

          white-space: nowrap;

          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* =================================================
           CARD TITLE
        ================================================= */

        .mx-student-id-card .mx-card-title {
          position: absolute;

          top: 258px;
          left: 24px;

          width: 88px;
        }

        .mx-student-id-card
          .mx-card-title p {
          margin: 0;

          color: #ffffff;

          font-weight: 800;

          text-transform: uppercase;

          font-size: 14px;

          line-height: 1.2;
        }

        .mx-student-id-card
          .mx-card-title
          .mx-rule {
          width: 24px;

          height: 2px;

          background:
            rgba(255, 255, 255, 0.85);

          margin-top: 8px;
        }

        /* =================================================
           PHOTO
        ================================================= */

        .mx-student-id-card .mx-photo-wrap {
          position: absolute;

          top: 176px;
          left: 130px;

          width: 170px;
        }

        .mx-student-id-card
          .mx-photo-outline {
          position: relative;
        }

        .mx-student-id-card
          .mx-photo-outline::before {
          content: "";

          position: absolute;

          inset: -6px;

          border-radius: 27px;

          border: 2px solid
            rgba(59, 130, 246, 0.3);

          pointer-events: none;
        }

        .mx-student-id-card .mx-photo-box {
          width: 170px;
          height: 208px;

          border-radius: 23px;

          overflow: hidden;

          border: 5px solid
            var(--mx-primary);

          background: #f1f5f9;

          box-shadow:
            0 15px 25px -10px
            rgba(30, 58, 138, 0.35);
        }

        .mx-student-id-card
          .mx-photo-box
          img {
          width: 100%;
          height: 100%;

          object-fit: cover;

          display: block;
        }

        .mx-student-id-card
          .mx-photo-placeholder {
          width: 100%;
          height: 100%;

          display: flex;

          flex-direction: column;

          align-items: center;
          justify-content: center;

          gap: 8px;

          background:
            radial-gradient(
              circle at 50% 35%,
              #dbeafe 0,
              #eff6ff 35%,
              #f8fafc 70%
            );

          color: var(--mx-primary);
        }

        .mx-student-id-card
          .mx-photo-placeholder
          svg {
          width: 58px;
          height: 58px;
        }

        .mx-student-id-card
          .mx-photo-placeholder
          span {
          font-size: 10px;

          font-weight: 800;

          letter-spacing: 2px;

          color: var(--mx-primary-dark);
        }

        /* =================================================
           STUDENT NAME
        ================================================= */

        .mx-student-id-card .mx-name-block {
          position: absolute;

          top: 398px;

          left: 24px;
          right: 24px;

          text-align: center;
        }

        .mx-student-id-card .mx-student-name {
          margin: 0;

          font-size: 22px;

          line-height: 1;

          font-weight: 800;

          text-transform: uppercase;

          letter-spacing: -0.01em;

          color: var(--mx-font);

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        .mx-student-id-card .mx-student-grade {
          margin: 6px 0 0;

          font-size: 13px;

          font-weight: 800;

          text-transform: uppercase;

          color: var(--mx-primary);
        }

        /* =================================================
           DIVIDER
        ================================================= */

        .mx-student-id-card .mx-divider {
          position: absolute;

          top: 450px;

          left: 28px;
          right: 28px;

          height: 1px;

          background: #e2e8f0;
        }

        /* =================================================
           DETAILS + QR
        ================================================= */

        .mx-student-id-card .mx-details-row {
          position: absolute;

          top: 461px;

          left: 28px;
          right: 28px;

          display: grid;

          grid-template-columns:
            1fr 92px;

          gap: 12px;

          align-items: start;
        }

        .mx-student-id-card
          .mx-details-list {
          display: flex;

          flex-direction: column;

          gap: 7px;

          min-width: 0;
        }

        .mx-student-id-card .mx-detail {
          display: flex;

          align-items: center;

          gap: 8px;

          min-width: 0;

          height: 22px;
        }

        .mx-student-id-card
          .mx-detail-icon {
          flex-shrink: 0;

          width: 22px;
          height: 22px;

          border-radius: 7px;

          background:
            linear-gradient(
              to bottom right,
              var(--mx-primary-dark),
              var(--mx-primary)
            );

          display: flex;

          align-items: center;
          justify-content: center;
        }

        .mx-student-id-card
          .mx-detail-icon
          svg {
          width: 12px;
          height: 12px;

          stroke: #ffffff;
        }

        .mx-student-id-card
          .mx-detail-label {
          width: 76px;

          font-size: 9.5px;

          font-weight: 600;

          color: var(--mx-muted);

          white-space: nowrap;

          flex-shrink: 0;
        }

        .mx-student-id-card
          .mx-detail-sep {
          font-size: 10px;

          color: #94a3b8;

          margin: 0 6px;

          flex-shrink: 0;
        }

        .mx-student-id-card
          .mx-detail-value {
          min-width: 0;

          font-size: 10px;

          font-weight: 800;

          color: var(--mx-font);

          overflow: hidden;

          text-overflow: ellipsis;

          white-space: nowrap;
        }

        /* =================================================
           QR
        ================================================= */

        .mx-student-id-card .mx-qr-block {
          text-align: center;

          padding-top: 2px;

          width: 92px;
        }

        .mx-student-id-card .mx-qr-frame {
          width: 92px;
          height: 92px;

          border-radius: 14px;

          border: 2px solid var(--mx-ink);

          padding: 6px;

          background: var(--mx-background);

          box-shadow:
            0 2px 6px
            rgba(0, 0, 0, 0.08);

          overflow: hidden;
        }

        .mx-student-id-card
          .mx-qr-frame
          img {
          width: 100%;
          height: 100%;

          object-fit: contain;

          display: block;
        }

        .mx-student-id-card
          .mx-qr-caption {
          font-family: monospace;

          font-size: 7.5px;

          font-weight: 800;

          color: var(--mx-primary-dark);

          margin: 5px 0 0;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }

        /* =================================================
           PRINCIPAL
        ================================================= */

        .mx-student-id-card .mx-principal {
          position: absolute;

          top: 606px;

          left: 0;
          right: 0;

          display: flex;

          justify-content: center;
        }

        .mx-student-id-card
          .mx-principal-inner {
          text-align: center;

          min-width: 170px;
        }

        .mx-student-id-card
          .mx-signature-line {
          height: 26px;

          border-bottom:
            1px solid
            var(--mx-primary-dark);

          display: flex;

          align-items: flex-end;

          justify-content: center;
        }

        .mx-student-id-card
          .mx-signature-line
          span {
          font-style: italic;

          font-size: 18px;

          color: var(--mx-primary-dark);

          font-family:
            "Brush Script MT",
            "Segoe Script",
            cursive;

          line-height: 1;
        }

        .mx-student-id-card
          .mx-principal-label {
          margin: 5px 0 0;

          font-size: 10px;

          font-weight: 700;

          color: var(--mx-primary);
        }

        /* =================================================
           FOOTER
        ================================================= */

        .mx-student-id-card .mx-footer {
          position: absolute;

          bottom: 0;

          left: 0;
          right: 0;

          height: 46px;

          background:
            linear-gradient(
              to right,
              var(--mx-footer),
              var(--mx-primary-dark),
              var(--mx-footer)
            );

          color: #ffffff;

          display: flex;

          align-items: center;

          justify-content: space-between;

          padding: 0 24px;
        }

        .mx-student-id-card
          .mx-footer-left {
          display: flex;

          align-items: center;

          gap: 8px;

          min-width: 0;
        }

        .mx-student-id-card
          .mx-footer-badge {
          width: 28px;
          height: 28px;

          border-radius: 8px;

          background:
            rgba(255, 255, 255, 0.1);

          border:
            1px solid
            rgba(255, 255, 255, 0.2);

          display: flex;

          align-items: center;
          justify-content: center;

          flex-shrink: 0;
        }

        .mx-student-id-card
          .mx-footer-badge
          svg {
          width: 14px;
          height: 14px;

          stroke: #ffffff;
        }

        .mx-student-id-card
          .mx-footer-left
          p {
          margin: 0;

          line-height: 1;
        }

        .mx-student-id-card
          .mx-footer-poweredby {
          font-size: 7px;

          color: var(--mx-accent);
        }

        .mx-student-id-card
          .mx-footer-brand {
          font-size: 10px;

          font-weight: 800;

          margin-top: 4px !important;
        }

        .mx-student-id-card
          .mx-footer-right {
          text-align: right;

          min-width: 0;
        }

        .mx-student-id-card
          .mx-footer-right
          p {
          margin: 0;
        }

        .mx-student-id-card
          .mx-footer-system {
          font-size: 8px;

          font-weight: 700;

          color: #dbeafe;
        }

        .mx-student-id-card
          .mx-footer-url {
          font-size: 7px;

          color: var(--mx-accent);

          margin-top: 4px !important;
        }

        /* =================================================
           PRINT
        ================================================= */

        @media print {
          .mx-student-id-card {
            width: 86mm !important;
            height: 125mm !important;

            min-width: 86mm !important;
            max-width: 86mm !important;

            min-height: 125mm !important;
            max-height: 125mm !important;

            margin: 0 !important;
            padding: 0 !important;

            border-radius: 0 !important;

            border: none !important;

            box-shadow: none !important;

            overflow: hidden !important;

            page-break-inside: avoid !important;

            break-inside: avoid !important;

            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .mx-student-id-card,
          .mx-student-id-card * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .mx-student-id-card
            .mx-lanyard-hole {
            box-shadow: none !important;

            background: #ffffff !important;
          }

          .mx-student-id-card
            .mx-card-bg {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }

        /* =================================================
           SCREEN RESPONSIVE PREVIEW
        ================================================= */

        @media screen and (max-width: 600px) {
          .mx-student-id-card {
            transform-origin: top center;

            transform:
              scale(
                min(
                  1,
                  calc(
                    (100vw - 32px) / 430
                  )
                )
              );
          }
        }
      `}</style>

      {/* ===================================================
          CARD
      =================================================== */}

      <div
        className="mx-student-id-card"
        style={
          {
            "--mx-primary": idCardColors.primaryColor,
            "--mx-primary-dark": idCardColors.primaryDarkColor,
            "--mx-primary-light": idCardColors.primaryLightColor,
            "--mx-accent": idCardColors.accentColor,
            "--mx-border": idCardColors.borderColor,
            "--mx-font": idCardColors.fontColor,
            "--mx-muted": idCardColors.mutedColor,
            "--mx-footer": idCardColors.footerColor,
            "--mx-background": idCardColors.backgroundColor,
          } as React.CSSProperties
        }
        data-student-id={student.id}
        data-admission-number={
          student.admission_number || ""
        }
        data-school-id={school.id}
        data-print-document="student-id-card"
      >
        {/* =================================================
            DECORATIVE SVG BACKGROUND
        ================================================= */}

        <svg
          className="mx-card-bg"
          viewBox="0 0 430 705"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={cornerTL}
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={idCardColors.primaryDarkColor}
              />

              <stop
                offset="100%"
                stopColor={idCardColors.primaryLightColor}
              />
            </linearGradient>

            <linearGradient
              id={cornerTR}
              x1="1"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={idCardColors.primaryDarkColor}
              />

              <stop
                offset="100%"
                stopColor={idCardColors.primaryLightColor}
              />
            </linearGradient>

            <linearGradient
              id={leftWave}
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={idCardColors.primaryDarkColor}
              />

              <stop
                offset="45%"
                stopColor={idCardColors.primaryColor}
              />

              <stop
                offset="100%"
                stopColor={idCardColors.primaryLightColor}
              />
            </linearGradient>

            <linearGradient
              id={rightWave}
              x1="1"
              y1="1"
              x2="0"
              y2="0"
            >
              <stop
                offset="0%"
                stopColor={idCardColors.primaryDarkColor}
              />

              <stop
                offset="60%"
                stopColor={idCardColors.primaryColor}
              />

              <stop
                offset="100%"
                stopColor={idCardColors.primaryLightColor}
              />
            </linearGradient>

            <radialGradient
              id={glow}
              cx="30%"
              cy="30%"
              r="80%"
            >
              <stop
                offset="0%"
                stopColor="#ffffff"
                stopOpacity="0.22"
              />

              <stop
                offset="100%"
                stopColor="#ffffff"
                stopOpacity="0"
              />
            </radialGradient>
          </defs>

          {/* Top-left circle */}

          <circle
            cx="-10"
            cy="-10"
            r="86"
            fill={`url(#${cornerTL})`}
          />

          {/* Top-right circle */}

          <circle
            cx="440"
            cy="-10"
            r="86"
            fill={`url(#${cornerTR})`}
          />

          {/* LEFT ACCENT */}

          <path
            d="
              M0,182
              L86,182
              L112,278
              L86,374
              L0,374
              Z
            "
            fill={`url(#${leftWave})`}
          />

          {/* Inner glow */}

          <path
            d="
              M0,200
              L66,200
              L86,278
              L66,356
              L0,356
              Z
            "
            fill={`url(#${glow})`}
          />

          {/* Highlight */}

          <path
            d="
              M0,190
              L78,190
              L102,278
              L78,366
              L0,366
            "
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Accent dot */}

          <circle
            cx="96"
            cy="255"
            r="2.4"
            fill="rgba(255,255,255,0.5)"
          />

          {/* RIGHT ACCENT */}

          <path
            d="
              M430,404
              L415,404
              L407,424
              L415,444
              L430,444
              Z
            "
            fill={`url(#${rightWave})`}
            opacity="0.9"
          />

          <path
            d="
              M430,410
              L420,410
              L414,424
              L420,438
              L430,438
            "
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* MAAMULX watermark */}

          <text
            x="404"
            y="356"
            transform="rotate(-90 404 356)"
            fontFamily="Manrope, sans-serif"
            fontWeight="800"
            fontSize="32"
            letterSpacing="6"
            fill={idCardColors.primaryDarkColor} opacity="0.08"
          >
            MAAMULX
          </text>

          {/* SCHOOL ERP watermark */}

          <text
            x="420"
            y="295"
            transform="rotate(-90 420 295)"
            fontFamily="Manrope, sans-serif"
            fontWeight="700"
            fontSize="11"
            letterSpacing="4"
            fill={idCardColors.primaryColor} opacity="0.75"
          >
            SCHOOL ERP
          </text>
        </svg>

        {/* =================================================
            LANYARD HOLE
        ================================================= */}

        <div
          className="mx-lanyard-hole"
          aria-hidden="true"
        />

        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="mx-content">

          {/* =================================================
              HEADER
          ================================================= */}

          <div className="mx-header">

            <div className="mx-logo-box">
              {school.logo_url ? (
                <img
                  src={school.logo_url}
                  alt={`${school.school_name} logo`}
                  draggable={false}
                />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={idCardColors.primaryColor}
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z" />

                  <path d="M3 7.5v6c0 1.5 4 4.5 9 4.5s9-3 9-4.5v-6" />
                </svg>
              )}
            </div>

            <div className="mx-header-text">

              <h2 className="mx-school-name">
                {school.school_name ||
                  "Tayo School"}
              </h2>

              <p className="mx-school-tagline">
                Excellence in Education
              </p>

              <div className="mx-header-rule" />

              <p className="mx-school-address">
                {schoolAddress}
              </p>

            </div>
          </div>

          {/* =================================================
              CARD TITLE
          ================================================= */}

          <div className="mx-card-title">

            <p>
              Student
              <br />
              ID Card
            </p>

            <div className="mx-rule" />

          </div>

          {/* =================================================
              PHOTO
          ================================================= */}

          <div className="mx-photo-wrap">

            <div className="mx-photo-outline">

              <div className="mx-photo-box">

                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={`${studentName} student`}
                    draggable={false}
                  />
                ) : (
                  <div
                    className="mx-photo-placeholder"
                    aria-label="Student photo unavailable"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="8"
                        r="3.5"
                      />

                      <path
                        d="
                          M5 21
                          c0-4
                          3-6.5
                          7-6.5
                          s7 2.5
                          7 6.5
                        "
                      />
                    </svg>

                    <span>
                      PHOTO
                    </span>
                  </div>
                )}

              </div>

            </div>

          </div>

          {/* =================================================
              STUDENT NAME
          ================================================= */}

          <div className="mx-name-block">

            <h2 className="mx-student-name">
              {studentName}
            </h2>

            <p className="mx-student-grade">
              Class: {studentGrade}
            </p>

          </div>

          {/* =================================================
              DIVIDER
          ================================================= */}

          <div className="mx-divider" />

          {/* =================================================
              DETAILS + QR
          ================================================= */}

          <div className="mx-details-row">

            <div className="mx-details-list">

              {/* STUDENT ID */}

              <div className="mx-detail">

                <div className="mx-detail-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    aria-hidden="true"
                  >
                    <circle
                      cx="12"
                      cy="8"
                      r="4"
                    />

                    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                  </svg>
                </div>

                <span className="mx-detail-label">
                  Student ID
                </span>

                <span className="mx-detail-sep">
                  :
                </span>

                <span className="mx-detail-value">
                  {studentId}
                </span>

              </div>



              {/* GRADE */}

            <div className="mx-detail">

                <div className="mx-detail-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    aria-hidden="true"
                  >
                    <path d="M22 10L12 5 2 10l10 5 10-5z" />

                    <path d="M6 12v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" />
                  </svg>
                </div>

                <span className="mx-detail-label">
                  Grade
                </span>

                <span className="mx-detail-sep">
                  :
                </span>

                <span className="mx-detail-value">
                  {getGrade(classInfo)}
                </span>

              </div>

              {/* SEX / GENDER */}

              <div className="mx-detail">

                <div className="mx-detail-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    aria-hidden="true"
                  >
                    <circle cx="9" cy="9" r="3" />
                    <path d="M9 12v8M6 17h6M15 5h4v4M19 5l-5 5" />
                  </svg>
                </div>

                <span className="mx-detail-label">
                  Sex
                </span>

                <span className="mx-detail-sep">
                  :
                </span>

                <span className="mx-detail-value">
                  {studentGender}
                </span>

              </div>
                            {/* DATE OF BIRTH */}

              <div className="mx-detail">

                <div className="mx-detail-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="16"
                      rx="2"
                    />

                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                </div>

                <span className="mx-detail-label">
                  Date of Birth
                </span>

                <span className="mx-detail-sep">
                  :
                </span>

                <span className="mx-detail-value">
                  {formatEthiopianDate(
                    student.date_of_birth
                  )}
                </span>

              </div>

              {/* ISSUE DATE */}

              <div className="mx-detail">

                <div className="mx-detail-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="16"
                      rx="2"
                    />

                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                </div>

                <span className="mx-detail-label">
                  Issue Date
                </span>

                <span className="mx-detail-sep">
                  :
                </span>

                <span className="mx-detail-value">
                  {formatEthiopianDate(issueDate)}
                </span>

              </div>

            </div>

            {/* =================================================
                QR CODE
            ================================================= */}

            <div className="mx-qr-block">

              <div className="mx-qr-frame">

                <img
                  src={qrUrl}
                  alt={`QR code for ${studentId}`}
                  draggable={false}
                />

              </div>

              <p className="mx-qr-caption">
                {studentId}
              </p>

            </div>

          </div>

          {/* =================================================
              PRINCIPAL
          ================================================= */}

          <div className="mx-principal">

            <div className="mx-principal-inner">

              <div className="mx-signature-line">
                {school.principal_name ? (
                  <span>
                    {school.principal_name}
                  </span>
                ) : null}
              </div>

              <p className="mx-principal-label">
                Principal
              </p>

            </div>

          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

          <div className="mx-footer">

            <div className="mx-footer-left">

              <div className="mx-footer-badge">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" />
                </svg>

              </div>

              <div>

                <p className="mx-footer-poweredby">
                  Powered by
                </p>

                <p className="mx-footer-brand">
                  MaamulX
                </p>

              </div>

            </div>

            <div className="mx-footer-right">

              <p className="mx-footer-system">
                School ERP System
              </p>

              <p className="mx-footer-url">
                www.maamulx.com
              </p>

            </div>

          </div>

        </div>
      </div>
    </>
  );
}