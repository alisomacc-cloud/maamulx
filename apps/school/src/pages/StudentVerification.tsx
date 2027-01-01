import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  GraduationCap,
  IdCard,
  LoaderCircle,
  MapPin,
  ShieldCheck,
  ShieldX,
  UserRound,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useApp } from "../contexts/appContext";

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
    invalidText: "This QR code is unknown or its verification token is no longer valid.",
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
  const shell = isDark ? "bg-[#0B1120] text-slate-100" : "bg-slate-50 text-slate-900";
  const panel = isDark ? "border-slate-800 bg-[#111827]" : "border-slate-200 bg-white";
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
        // Public verification is handled by a narrowly scoped Edge Function.
        // Never query the students table directly from this public page.
        const { data, error } = await supabase.functions.invoke<VerificationResponse>(
          "verify-student",
          { body: { token: safeToken } },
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

  const statusText = student?.status === "active"
    ? t.active
    : student?.status === "suspended"
      ? t.suspended
      : t.inactive;

  return (
    <main className={`min-h-screen ${shell} px-4 py-8 sm:px-6 sm:py-12`}>
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-3xl flex-col items-center justify-center">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-lg shadow-sky-600/20">
            <ShieldCheck size={23} />
          </div>
          <div>
            <p className="text-lg font-black tracking-tight">MaamulX <span className="text-sky-500">School</span></p>
            <p className={`text-xs ${muted}`}>{t.title}</p>
          </div>
        </div>

        <section className={`w-full overflow-hidden rounded-3xl border shadow-2xl ${panel}`}>
          <div className="border-b border-slate-700/10 bg-sky-600 px-6 py-7 text-center text-white sm:px-10">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
              <IdCard size={29} />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t.title}</h1>
            <p className="mt-2 text-sm text-sky-100">{t.subtitle}</p>
          </div>

          <div className="px-5 py-8 sm:px-10 sm:py-10">
            {state === "loading" && (
              <div className="flex flex-col items-center py-12 text-center">
                <LoaderCircle className="mb-5 animate-spin text-sky-500" size={42} />
                <p className="font-semibold">{t.checking}</p>
              </div>
            )}

            {state === "valid" && student && (
              <>
                <div className="mb-7 flex flex-col items-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                    <BadgeCheck size={38} />
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-4 py-1.5 text-sm font-bold text-emerald-500">{t.valid}</span>
                  <p className={`mt-3 text-xs ${muted}`}>{t.verified}</p>
                </div>

                <div className="mb-7 flex flex-col items-center gap-3 text-center">
                  {student.photo_url ? (
                    <img src={student.photo_url} alt={student.full_name} className="h-28 w-28 rounded-2xl border-4 border-sky-500/20 object-cover shadow-lg" referrerPolicy="no-referrer" />
                  ) : (
                    <div className={`flex h-28 w-28 items-center justify-center rounded-2xl ${isDark ? "bg-slate-800" : "bg-slate-100"}`}>
                      <UserRound size={42} className={muted} />
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-extrabold">{student.full_name}</h2>
                    {student.student_id && <p className={`mt-1 text-sm font-semibold ${muted}`}>{student.student_id}</p>}
                  </div>
                </div>

                <div className={`grid gap-3 rounded-2xl border p-4 sm:grid-cols-2 ${isDark ? "border-slate-700 bg-slate-900/50" : "border-slate-200 bg-slate-50"}`}>
                  <Info icon={<Building2 size={17} />} label={t.school} value={student.school_name} />
                  {student.branch_name && <Info icon={<MapPin size={17} />} label={t.branch} value={student.branch_name} />}
                  {(student.class_name || student.section) && <Info icon={<GraduationCap size={17} />} label={t.class} value={[student.class_name, student.section].filter(Boolean).join(" / ")} />}
                  <Info icon={<CalendarCheck size={17} />} label={t.status} value={statusText} />
                </div>
                <p className={`mt-5 text-center text-xs ${muted}`}>{t.protected}</p>
              </>
            )}

            {(state === "invalid" || state === "error") && (
              <div className="flex flex-col items-center py-10 text-center">
                <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${state === "invalid" ? "bg-rose-500/10 text-rose-500" : "bg-amber-500/10 text-amber-500"}`}>
                  <ShieldX size={38} />
                </div>
                <h2 className="text-xl font-extrabold">{state === "invalid" ? t.invalid : t.error}</h2>
                <p className={`mt-2 max-w-md text-sm leading-6 ${muted}`}>{state === "invalid" ? t.invalidText : t.error}</p>
                {state === "error" && (
                  <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-6 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-sky-700">{t.retry}</button>
                )}
              </div>
            )}
          </div>
        </section>

        <p className={`mt-6 text-xs font-medium ${muted}`}>{t.footer}</p>
      </div>
    </main>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl p-2">
      <span className="mt-0.5 shrink-0 text-sky-500">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-0.5 break-words text-sm font-bold">{value}</p>
      </div>
    </div>
  );
}
