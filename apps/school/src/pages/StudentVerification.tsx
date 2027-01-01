import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  GraduationCap,
  IdCard,
  LoaderCircle,
  Lock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  UserRound,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useApp } from "../contexts/appContext";
import landingPageLogo from "../assets/landingpagelogo.png";

type VerificationStudent = {
  full_name: string;
  student_id?: string | null;
  photo_url?: string | null;
  class_name?: string | null;
  section?: string | null;
  school_name: string;
  school_logo_url?: string | null;
  branch_name?: string | null;
  school_city?: string | null;
  status: "active" | "inactive" | "suspended" | string;
};

type VerificationResponse = {
  valid: boolean;
  student?: VerificationStudent;
  message?: string;
};

type ViewState = "loading" | "valid" | "invalid" | "error";

const copy = {
  so: {
    title: "Xaqiijinta Ardayga",
    subtitle: "Nidaamka xaqiijinta aqoonsiga ardayga ee MaamulX School",
    checking: "Aqoonsiga ardayga ayaa la xaqiijinayaa...",
    valid: "Aqoonsi sax ah",
    invalid: "Aqoonsi lama xaqiijin",
    invalidText: "QR code-kan lama aqoonsan ama aqoonsigiisu ma shaqaynayo.",
    error: "Xaqiijinta hadda lama samayn karo. Fadlan mar kale isku day.",
    student: "Ardayga",
    studentId: "Lambarka ardayga",
    school: "Dugsiga",
    branch: "Faraca",
    class: "Fasalka",
    status: "Xaaladda",
    active: "Wuu shaqaynayaa",
    inactive: "Ma shaqaynayo",
    suspended: "La hakiyey",
    verified: "Waxaa xaqiijiyey MaamulX School",
    verifiedBadge: "La Xaqiijiyey",
    protected: "Xogta gaarka ah ee ardayga lama soo bandhigo.",
    retry: "Mar kale isku day",
    footer: "Powered by MaamulX",
  },
  en: {
    title: "Student Verification",
    subtitle: "Student identity verification by MaamulX School",
    checking: "Verifying student identity...",
    valid: "Verified identity",
    invalid: "Identity not verified",
    invalidText:
      "This QR code is unknown or its verification token is no longer valid.",
    error: "Verification is temporarily unavailable. Please try again.",
    student: "Student",
    studentId: "Student ID",
    school: "School",
    branch: "Branch",
    class: "Class",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    suspended: "Suspended",
    verified: "Verified by MaamulX School",
    verifiedBadge: "Verified",
    protected: "Private student information is not displayed.",
    retry: "Try again",
    footer: "Powered by MaamulX",
  },
  am: {
    title: "የተማሪ ማረጋገጫ",
    subtitle: "በMaamulX School የተማሪ መለያ ማረጋገጫ",
    checking: "የተማሪው መለያ በማረጋገጥ ላይ...",
    valid: "ትክክለኛ መለያ",
    invalid: "መለያው አልተረጋገጠም",
    invalidText: "ይህ QR code አይታወቅም ወይም የማረጋገጫ ቶከኑ አይሰራም።",
    error: "ማረጋገጫው ለጊዜው አይገኝም። እባክዎ እንደገና ይሞክሩ።",
    student: "ተማሪ",
    studentId: "የተማሪ መለያ",
    school: "ትምህርት ቤት",
    branch: "ቅርንጫፍ",
    class: "ክፍል",
    status: "ሁኔታ",
    active: "ንቁ",
    inactive: "ንቁ አይደለም",
    suspended: "ታግዷል",
    verified: "በMaamulX School የተረጋገጠ",
    verifiedBadge: "የተረጋገጠ",
    protected: "የተማሪው የግል መረጃ አይታይም።",
    retry: "እንደገና ይሞክሩ",
    footer: "Powered by MaamulX",
  },
};

export default function StudentVerification() {
  const { token = "" } = useParams<{ token: string }>();
  const { language, darkMode } = useApp();
  const t = copy[language] || copy.so;
  const [state, setState] = useState<ViewState>("loading");
  const [student, setStudent] = useState<VerificationStudent | null>(null);
  const [attempt, setAttempt] = useState(0);

  const isDark = darkMode;
  const shell = isDark
    ? "bg-[#0B1120] text-slate-100"
    : "bg-slate-50 text-slate-900";
  const panel = isDark
    ? "border-blue-500/20 bg-[#0F172A]/85 backdrop-blur-xl shadow-[0_0_50px_rgba(37,99,235,0.12)]"
    : "border-slate-200/90 bg-white/95 backdrop-blur-xl shadow-[0_20px_60px_rgba(15,23,42,0.08)]";
  const softCard = isDark
    ? "border-slate-800/90 bg-slate-900/60"
    : "border-slate-200/80 bg-slate-50/90";
  const muted = isDark ? "text-slate-400" : "text-slate-500";

  const safeToken = useMemo(() => token.trim(), [token]);

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      setState("loading");
      setStudent(null);

      if (!safeToken || safeToken.length < 20 || safeToken.length > 200) {
        setState("invalid");
        return;
      }

      try {
        const { data, error } =
          await supabase.functions.invoke<VerificationResponse>(
            "verify-student",
            { body: { token: safeToken } }
          );

        if (error) throw error;
        if (cancelled) return;

        if (data?.valid && data.student) {
          setStudent(data.student);
          setState("valid");
        } else {
          setState("invalid");
        }
      } catch (error) {
        console.error("Student verification failed:", error);
        if (!cancelled) setState("error");
      }
    };

    void verify();
    return () => {
      cancelled = true;
    };
  }, [safeToken, attempt]);

  const statusConfig =
    student?.status === "active"
      ? {
          text: t.active,
          badgeClass:
            "bg-emerald-500/10 text-emerald-500 border-emerald-500/25",
          dotClass: "bg-emerald-500",
        }
      : student?.status === "suspended"
        ? {
            text: t.suspended,
            badgeClass: "bg-amber-500/10 text-amber-500 border-amber-500/25",
            dotClass: "bg-amber-500",
          }
        : {
            text: t.inactive,
            badgeClass: "bg-rose-500/10 text-rose-500 border-rose-500/25",
            dotClass: "bg-rose-500",
          };

  return (
    <>
      <style>
        {`
          @keyframes verifyFadeUp {
            0% { opacity: 0; transform: translateY(14px) scale(0.985); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
          }
          .verify-enter {
            animation: verifyFadeUp 0.45s ease-out both;
          }
        `}
      </style>

      <main
        className={`relative min-h-screen overflow-hidden ${shell} px-3.5 py-6 sm:px-6 sm:py-10 lg:py-14`}
      >
        {/* Ambient background glows */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-blue-600/15 blur-3xl sm:h-[28rem] sm:w-[28rem]" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="absolute bottom-1/4 left-0 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-4xl flex-col items-center justify-center sm:min-h-[calc(100vh-5rem)]">
          {/* Top Brand Bar */}
          <header className="verify-enter mb-5 flex w-full items-center justify-between gap-3 sm:mb-7">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center sm:h-12 sm:w-12">
                <img
                  src={landingPageLogo}
                  alt="MaamulX School"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-base font-black tracking-tight sm:text-lg">
                  MaamulX <span className="text-blue-500">School</span>
                </p>
                <p className={`text-[11px] sm:text-xs ${muted}`}>{t.title}</p>
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                isDark
                  ? "border-blue-500/25 bg-blue-500/10 text-blue-400"
                  : "border-blue-200 bg-blue-50 text-blue-600"
              }`}
            >
              <Lock size={12} />
              <span className="hidden sm:inline">Secure Verification</span>
              <span className="sm:hidden">Secure</span>
            </div>
          </header>

          {/* Main Verification Card */}
          <section
            className={`verify-enter w-full overflow-hidden rounded-3xl border sm:rounded-[2rem] ${panel}`}
          >
            {/* Header Banner */}
            <div className="relative overflow-hidden bg-blue-500 px-5 py-6 text-white sm:px-8 sm:py-7">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
              <div className="relative z-10 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm sm:h-14 sm:w-14">
                    <IdCard size={26} />
                  </div>
                  <div>
                    <h1 className="text-xl font-black tracking-tight sm:text-2xl">
                      {t.title}
                    </h1>
                    <p className="mt-0.5 text-xs text-blue-100 sm:text-sm">
                      {t.subtitle}
                    </p>
                  </div>
                </div>

                {state === "valid" && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                    <BadgeCheck size={15} className="text-emerald-300" />
                    <span>{t.verifiedBadge}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Content Area */}
            <div className="p-4 sm:p-7 lg:p-8">
              {/* LOADING STATE */}
              {state === "loading" && (
                <div className="flex flex-col items-center py-14 text-center sm:py-16">
                  <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
                    <LoaderCircle className="animate-spin" size={34} />
                  </div>
                  <p className="text-sm font-bold sm:text-base">{t.checking}</p>
                  <p className={`mt-1.5 text-xs ${muted}`}>{t.protected}</p>
                </div>
              )}

              {/* VALID STATE */}
              {state === "valid" && student && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7">
                  {/* Left Column: Digital Student ID Card */}
                  <div
                    className={`flex flex-col items-center justify-between rounded-2xl border p-5 text-center sm:rounded-3xl sm:p-6 lg:col-span-5 ${
                      isDark
                        ? "border-blue-500/20 bg-blue-500/10"
                        : "border-blue-100 bg-blue-500/5"
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${statusConfig.badgeClass}`}
                    >
                      <span
                        className={`h-2 w-2 animate-pulse rounded-full ${statusConfig.dotClass}`}
                      />
                      {t.valid}
                    </span>

                    <div className="my-5 flex flex-col items-center">
                      <div className="relative">
                        {student.photo_url ? (
                          <img
                            src={student.photo_url}
                            alt={student.full_name}
                            className="h-28 w-28 rounded-[1.75rem] border-4 border-blue-500/25 object-cover shadow-xl shadow-blue-950/20 sm:h-32 sm:w-32"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div
                            className={`flex h-28 w-28 items-center justify-center rounded-[1.75rem] border-4 border-blue-500/20 sm:h-32 sm:w-32 ${
                              isDark ? "bg-slate-800" : "bg-slate-100"
                            }`}
                          >
                            <UserRound size={46} className={muted} />
                          </div>
                        )}
                        <div className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-xl border-2 border-white bg-emerald-500 text-white shadow-md dark:border-[#0B1120]">
                          <BadgeCheck size={16} />
                        </div>
                      </div>

                      <h2 className="mt-4 text-lg font-black tracking-tight sm:text-xl">
                        {student.full_name}
                      </h2>

                      {student.student_id && (
                        <span
                          className={`mt-1.5 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold tracking-wider ${
                            isDark
                              ? "border-slate-700 bg-slate-800/80 text-blue-400"
                              : "border-slate-200 bg-white text-blue-600"
                          }`}
                        >
                          <IdCard size={13} />
                          {student.student_id}
                        </span>
                      )}
                    </div>

                    <p className={`text-[11px] font-medium ${muted}`}>
                      {t.verified}
                    </p>
                  </div>

                  {/* Right Column: School Header + Grid Info */}
                  <div className="flex flex-col justify-between gap-4 lg:col-span-7">
                    {/* School Identity Banner */}
                    <div
                      className={`flex items-center gap-3.5 rounded-2xl border p-4 sm:gap-4 sm:p-5 ${softCard}`}
                    >
                      {student.school_logo_url ? (
                        <img
                          src={student.school_logo_url}
                          alt={`${student.school_name} logo`}
                          className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200/70 bg-white object-contain p-1.5 shadow-sm sm:h-16 sm:w-16"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20 sm:h-16 sm:w-16">
                          <Building2 size={26} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-[10px] font-bold uppercase tracking-[0.16em] ${muted}`}
                        >
                          {t.school}
                        </p>
                        <h3 className="truncate text-base font-black tracking-tight sm:text-lg">
                          {student.school_name}
                        </h3>
                        {student.school_city && (
                          <p
                            className={`mt-0.5 flex items-center gap-1 text-xs ${muted}`}
                          >
                            <MapPin size={12} className="shrink-0" />
                            <span className="truncate">
                              {student.school_city}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Details Grid: 2 columns on mobile & desktop */}
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                      <Info
                        icon={<Building2 size={16} />}
                        label={t.school}
                        value={student.school_name}
                        isDark={isDark}
                      />

                      {student.branch_name && (
                        <Info
                          icon={<MapPin size={16} />}
                          label={t.branch}
                          value={student.branch_name}
                          isDark={isDark}
                        />
                      )}

                      {(student.class_name || student.section) && (
                        <Info
                          icon={<GraduationCap size={16} />}
                          label={t.class}
                          value={[student.class_name, student.section]
                            .filter(Boolean)
                            .join(" / ")}
                          isDark={isDark}
                        />
                      )}

                      <Info
                        icon={<CalendarCheck size={16} />}
                        label={t.status}
                        value={statusConfig.text}
                        isDark={isDark}
                        valueClassName={
                          student.status === "active"
                            ? "text-emerald-500"
                            : student.status === "suspended"
                              ? "text-amber-500"
                              : "text-rose-500"
                        }
                      />
                    </div>

                    {/* Privacy Notice */}
                    <div
                      className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-center text-[11px] font-medium ${softCard} ${muted}`}
                    >
                      <Lock size={13} className="shrink-0 text-blue-500" />
                      <span>{t.protected}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* INVALID / ERROR STATE */}
              {(state === "invalid" || state === "error") && (
                <div className="flex flex-col items-center py-10 text-center sm:py-14">
                  <div
                    className={`mb-5 flex h-18 w-18 items-center justify-center rounded-3xl border p-4 ${
                      state === "invalid"
                        ? "border-rose-500/20 bg-rose-500/10 text-rose-500"
                        : "border-amber-500/20 bg-amber-500/10 text-amber-500"
                    }`}
                  >
                    <ShieldX size={38} />
                  </div>
                  <h2 className="text-xl font-black tracking-tight sm:text-2xl">
                    {state === "invalid" ? t.invalid : t.error}
                  </h2>
                  <p
                    className={`mt-2 max-w-md text-xs leading-6 sm:text-sm ${muted}`}
                  >
                    {state === "invalid" ? t.invalidText : t.error}
                  </p>
                  {state === "error" && (
                    <button
                      type="button"
                      onClick={() => setAttempt((value) => value + 1)}
                      className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/25"
                    >
                      <RefreshCw size={15} />
                      {t.retry}
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Footer */}
          <footer
            className={`mt-5 flex items-center gap-2 text-xs font-semibold sm:mt-7 ${muted}`}
          >
            <ShieldCheck size={14} className="text-blue-500" />
            <span>{t.footer}</span>
          </footer>
        </div>
      </main>
    </>
  );
}

function Info({
  icon,
  label,
  value,
  isDark,
  valueClassName = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  isDark: boolean;
  valueClassName?: string;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-1.5 rounded-2xl border p-3.5 transition-colors sm:p-4 ${
        isDark
          ? "border-slate-800 bg-slate-900/60 hover:border-blue-500/30"
          : "border-slate-200/80 bg-slate-50/80 hover:border-blue-200"
      }`}
    >
      <div className="flex items-center gap-1.5 text-blue-500">
        <span className="shrink-0">{icon}</span>
        <p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {label}
        </p>
      </div>
      <p
        className={`break-words text-xs font-extrabold sm:text-sm ${valueClassName}`}
      >
        {value}
      </p>
    </div>
  );
}