
import React, { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Building2, Check, CheckCircle2, ChevronDown,
  CircleCheck, Globe2, GraduationCap, Loader2, Mail, MapPin, Phone,
  ShieldCheck, Sparkles, User, Users, BookOpen, CalendarDays,
  ChartNoAxesCombined, AlertCircle, X,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import landingPageLogo from "../assets/landingpagelogo.png";

const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

// Capitalize the first letter of every word.
const toTitleCase = (value: string) =>
  value
    .toLocaleLowerCase()
    .replace(/(^|[\s-])(\p{L})/gu, (_, separator, letter) =>
      separator + letter.toLocaleUpperCase()
    );

const normalizeText = (value: string) =>
  value.trim().replace(/\s+/g, " ");

// businesses.slug is NOT NULL and should be unique per workspace.
const createBusinessSlug = (value: string) => {
  const base = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);

  return `${base || "school"}-${Date.now().toString(36)}`;
};

const inputClass =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60";

const selectClass =
  "w-full min-w-0 appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm font-semibold text-slate-900 outline-none transition-all hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60";

const schoolTypes = [
  "KG", "Primary", "Secondary", "KG & Primary",
  "Primary & Secondary", "KG, Primary & Secondary",
  "University", "College", "Other",
];

const currencies = [
  { value: "ETB", label: "ETB — Ethiopian Birr" },
  { value: "USD", label: "USD — US Dollar" },
  { value: "KES", label: "KES — Kenyan Shilling" },
  { value: "SOS", label: "SOS — Somali Shilling" },
  { value: "DJF", label: "DJF — Djiboutian Franc" },
  { value: "GBP", label: "GBP — British Pound" },
  { value: "EUR", label: "EUR — Euro" },
];

const timezones = [
  { value: "Africa/Addis_Ababa", label: "Addis Ababa (EAT, UTC+3)" },
  { value: "Africa/Nairobi", label: "Nairobi (EAT, UTC+3)" },
  { value: "Africa/Mogadishu", label: "Mogadishu (EAT, UTC+3)" },
  { value: "Africa/Djibouti", label: "Djibouti (EAT, UTC+3)" },
  { value: "Africa/Kampala", label: "Kampala (EAT, UTC+3)" },
  { value: "Africa/Dar_es_Salaam", label: "Dar es Salaam (EAT, UTC+3)" },
  { value: "Africa/Cairo", label: "Cairo" },
  { value: "UTC", label: "UTC" },
];

const benefits = [
  {
    icon: Users,
    title: "Student Management",
    description: "Manage student records, admissions and profiles.",
  },
  {
    icon: BookOpen,
    title: "Academic Management",
    description: "Organize grades, classes and subjects.",
  },
  {
    icon: CalendarDays,
    title: "Smart Timetable",
    description: "Create and manage academic schedules.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Reports & Insights",
    description: "Monitor school activities and performance.",
  },
];

/* -------------------------------------------------------
   REUSABLE FORM FIELDS
------------------------------------------------------- */

type StepFieldProps = {
  label: string;
  icon: React.ElementType;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
  autoComplete?: string;
};

function StepField({
  label, icon: Icon, value, onChange, placeholder,
  type = "text", required = false, disabled = false,
  maxLength, autoComplete,
}: StepFieldProps) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          maxLength={maxLength}
          autoComplete={autoComplete}
          className={inputClass}
        />
      </div>
    </div>
  );
}

type StepSelectProps = {
  label: string;
  icon: React.ElementType;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
  required?: boolean;
};

function StepSelect({
  label, icon: Icon, value, onChange, options,
  disabled = false, required = false,
}: StepSelectProps) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          required={required}
          className={selectClass}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={17}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
      </div>
    </div>
  );
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message);
  }

  return "Something went wrong. Please try again.";
}

function Logo() {
  return (
    <Link to="/" className="inline-flex max-w-full items-center gap-2.5">
      <img
        src={landingPageLogo}
        alt="MaamulX"
        className="h-10 w-auto max-w-[105px] object-contain mix-blend-multiply"
      />
      <span className="text-2xl font-black tracking-tight text-slate-950">
        Maamul<span className="text-blue-600">X</span>
      </span>
    </Link>
  );
}

/* -------------------------------------------------------
   SCHOOL SETUP
------------------------------------------------------- */

export default function SchoolSetup() {
  const navigate = useNavigate();

  const [loadingSession, setLoadingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerName, setOwnerName] = useState("");

  const [schoolName, setSchoolName] = useState("");
  const [schoolType, setSchoolType] = useState("Primary");
  const [branchName, setBranchName] = useState("Main Branch");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");

  const [currency, setCurrency] = useState("ETB");
  const [timezone, setTimezone] = useState("Africa/Addis_Ababa");

  // Platform support contact is loaded from platform settings (never hard-coded).
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportPhone, setSupportPhone] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportError, setSupportError] = useState("");

  const progress = useMemo(() => (step / 3) * 100, [step]);

  /* SESSION */
  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session?.user) {
          navigate("/register/school", { replace: true });
          return;
        }

        if (!active) return;

        const user = session.user;
        const metadata = user.user_metadata || {};

        setOwnerEmail(user.email || "");
        setOwnerName(
          metadata.full_name || metadata.name || metadata.owner_name || ""
        );
      } catch (err) {
        console.error("School setup session error:", err);
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoadingSession(false);
      }
    };

    loadSession();

    return () => {
      active = false;
    };
  }, [navigate]);

  /* PLATFORM SUPPORT SETTINGS */
  useEffect(() => {
    let active = true;

    const loadSupportSettings = async () => {
      setSupportLoading(true);
      setSupportError("");
      try {
        const { data, error: settingsError } = await supabase
          .from("platform_support_settings")
          .select("support_phone, support_email")
          .order("id", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (settingsError) throw settingsError;
        if (active) {
          setSupportPhone(data?.support_phone?.trim() || "");
          setSupportEmail(data?.support_email?.trim() || "");
        }
      } catch (err) {
        console.error("Platform support settings error:", err);
        if (active) setSupportError("Support contact details are temporarily unavailable.");
      } finally {
        if (active) setSupportLoading(false);
      }
    };

    loadSupportSettings();
    return () => { active = false; };
  }, []);

  /* VALIDATION */
  const validateStep = async () => {
    setError("");
    setSuccess("");

    if (step === 1) {
      if (normalizeText(schoolName).length < 2) {
        setError("Please enter your school name.");
        return false;
      }

      if (normalizeText(schoolName).length > 150) {
        setError("School name is too long.");
        return false;
      }

      if (!normalizeText(branchName)) {
        setError("Please enter your main branch name.");
        return false;
      }

      if (!phone.trim()) {
        setError("Please enter your school phone number.");
        return false;
      }

      if (!city.trim()) {
        setError("Please enter your school city.");
        return false;
      }

      return true;
    }

    if (step === 2) {
      if (normalizeText(ownerName).length < 2) {
        setError("Please enter the school owner's full name.");
        return false;
      }

      if (!ownerEmail.trim()) {
        setError("Owner email address is missing. Please sign in again.");
        return false;
      }

      return true;
    }

    if (!currency || !timezone) {
      setError("Please select your currency and timezone.");
      return false;
    }

    return true;
  };

  const handleNext = async () => {
    if (submitting) return;

    const valid = await validateStep();
    if (!valid) return;

    setStep((current) => Math.min(3, current + 1));
  };

  const handlePrevious = () => {
    setError("");
    setSuccess("");
    setStep((current) => Math.max(1, current - 1));
  };

  /* SUBMIT */

const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  if (submitting) return;

  if (step < 3) {
    await handleNext();
    return;
  }

  const valid = await validateStep();
  if (!valid) return;

  setSubmitting(true);
  setError("");
  setSuccess("");

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
      throw new Error(
        "Your session has expired. Please sign in again."
      );
    }

    const cleanSchoolName = toTitleCase(
      normalizeText(schoolName)
    );

    const cleanBranchName = toTitleCase(
      normalizeText(branchName)
    );

    const cleanOwnerName = normalizeText(ownerName);
    const cleanEmail = ownerEmail.trim().toLowerCase();

    // Create Business + School + Branch + Owner + Referral
    // in one secure database transaction.
    // Referral code is read securely from Auth metadata in SQL.
    const {
      data: registration,
      error: registrationError,
    } = await supabase.rpc("register_school_workspace", {
      p_school_name: cleanSchoolName,
      p_school_type: schoolType,
      p_branch_name: cleanBranchName,
      p_owner_name: cleanOwnerName,
      p_owner_email: cleanEmail,
      p_phone: phone.trim(),
      p_city: city.trim(),
      p_address: address.trim(),
      p_currency: currency,
      p_timezone: timezone,
    });

    if (registrationError) {
      throw registrationError;
    }

    if (
      !registration ||
      !registration.business_id ||
      !registration.school_id ||
      !registration.branch_id
    ) {
      throw new Error(
        "The school workspace could not be completed. Please try again."
      );
    }

    const businessId = registration.business_id;
    const schoolId = registration.school_id;
    const branchId = registration.branch_id;

    // Save school context
    const schoolContext = {
      business_id: businessId,
      school_id: schoolId,
      school_branch_id: branchId,
      user_id: user.id,
      school_name: cleanSchoolName,
      branch_name: cleanBranchName,
      role: "owner",
      currency,
      timezone,
    };

    localStorage.setItem(
      "maamulx_school_context",
      JSON.stringify(schoolContext)
    );

    setSuccess(
      "Your school workspace has been created successfully."
    );

    window.setTimeout(() => {
      window.location.href = SCHOOL_APP_URL;
    }, 1200);

  } catch (err) {
    console.error("School setup failed:", err);
    setError(getErrorMessage(err));
  } finally {
    setSubmitting(false);
  }
};


  const openExitConfirmation = () => {
    if (submitting) return;
    setExitModalOpen(true);
  };

  const leaveSetup = () => {
    setExitModalOpen(false);
    navigate("/register", { replace: true });
  };

  /* ALERTS */
  const renderError = () => (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0, y: -5 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-4 overflow-hidden"
        >
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 sm:p-4"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
            <p className="text-xs font-semibold leading-6 text-red-700 sm:text-sm">
              {error}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderSuccess = () => (
    <AnimatePresence>
      {success && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-4 overflow-hidden"
        >
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 sm:p-4">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
            <p className="text-xs font-semibold leading-6 text-emerald-700 sm:text-sm">
              {success}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  /* STEP HEADER */
  const renderStepHeader = () => {
    const headings = [
      {
        title: "School information",
        description: "Tell us about your school and its main branch.",
        icon: Building2,
      },
      {
        title: "Owner information",
        description: "Confirm the details of the school owner.",
        icon: User,
      },
      {
        title: "Regional settings",
        description: "Choose the currency and timezone for your school.",
        icon: Globe2,
      },
    ];

    const current = headings[step - 1];
    const Icon = current.icon;

    return (
      <>
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 sm:h-12 sm:w-12">
            <Icon size={23} className="text-blue-600" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-blue-600 sm:text-xs">
              Step {step} of 3
            </p>
            <h2 className="mt-1 break-words text-base font-black text-slate-950 sm:text-lg">
              {current.title}
            </h2>
          </div>

          <span className="shrink-0 rounded-full border border-blue-100 bg-blue-50 px-2 py-1 text-[9px] font-bold text-blue-700 sm:px-2.5 sm:text-xs">
            {Math.round(progress)}%
          </span>
        </div>

        <p className="mt-3 text-xs leading-6 text-slate-500 sm:text-sm">
          {current.description}
        </p>

        <div className="mt-4 flex gap-2">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                item <= step ? "bg-blue-600" : "bg-slate-200"
              }`}
            />
          ))}
        </div>
      </>
    );
  };

  /* STEP CONTENT */
  const renderStepContent = () => (
    <AnimatePresence mode="wait">
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
        transition={{ duration: 0.22 }}
        className="min-w-0"
      >
        {step === 1 && (
          <div className="space-y-4 sm:space-y-5">
            {/* SCHOOL NAME FIRST */}
            <StepField
              label="School name"
              icon={GraduationCap}
              value={schoolName}
              onChange={(value) => setSchoolName(toTitleCase(value))}
              placeholder="e.g. MaamulX Model School"
              required
              disabled={submitting}
              maxLength={150}
            />

            <StepSelect
              label="School type"
              icon={Building2}
              value={schoolType}
              onChange={setSchoolType}
              options={schoolTypes.map((type) => ({
                value: type,
                label: type,
              }))}
              disabled={submitting}
              required
            />

            <StepField
              label="Main branch name"
              icon={Building2}
              value={branchName}
              onChange={(value) => setBranchName(toTitleCase(value))}
              placeholder="e.g. Main Branch"
              required
              disabled={submitting}
              maxLength={100}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <StepField
                label="Phone number"
                icon={Phone}
                value={phone}
                onChange={setPhone}
                placeholder="+251..."
                required
                disabled={submitting}
              />

              <StepField
                label="City"
                icon={MapPin}
                value={city}
                onChange={setCity}
                placeholder="e.g. Jigjiga"
                required
                disabled={submitting}
              />
            </div>

            <StepField
              label="School address"
              icon={MapPin}
              value={address}
              onChange={setAddress}
              placeholder="Street, area or school location"
              disabled={submitting}
              maxLength={250}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 sm:space-y-5">
            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-3 sm:p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                  <ShieldCheck size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-slate-800">
                    School owner account
                  </p>
                  <p className="mt-1 text-xs leading-6 text-slate-500">
                    This account will establish ownership of your school
                    workspace. You can add teachers and administrators later.
                  </p>
                </div>
              </div>
            </div>

            <StepField
              label="Owner full name"
              icon={User}
              value={ownerName}
              onChange={setOwnerName}
              placeholder="Enter owner's full name"
              required
              disabled={submitting}
              maxLength={100}
              autoComplete="name"
            />

            <StepField
              label="Owner email address"
              icon={Mail}
              value={ownerEmail}
              onChange={setOwnerEmail}
              placeholder="owner@example.com"
              type="email"
              required
              disabled
              autoComplete="email"
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 sm:space-y-5">
            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-3 sm:p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                  <Globe2 size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-slate-800">
                    Regional preferences
                  </p>
                  <p className="mt-1 text-xs leading-6 text-slate-500">
                    These settings determine how dates, times and financial
                    values are displayed in your school workspace.
                  </p>
                </div>
              </div>
            </div>

            <StepSelect
              label="School currency"
              icon={Globe2}
              value={currency}
              onChange={setCurrency}
              options={currencies}
              disabled={submitting}
              required
            />

            <StepSelect
              label="School timezone"
              icon={CalendarDays}
              value={timezone}
              onChange={setTimezone}
              options={timezones}
              disabled={submitting}
              required
            />

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Setup summary
              </p>

              <div className="mt-3 space-y-3">
                {[
                  ["School", toTitleCase(normalizeText(schoolName))],
                  ["School type", schoolType],
                  ["Main branch", toTitleCase(normalizeText(branchName))],
                  ["Owner", ownerName],
                  ["Email", ownerEmail],
                  ["Currency", currency],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex min-w-0 items-start justify-between gap-3 text-xs"
                  >
                    <span className="shrink-0 font-semibold text-slate-500">
                      {label}
                    </span>
                    <span className="min-w-0 break-words text-right font-extrabold text-slate-800">
                      {value || "—"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );

  /* FORM */
  const renderForm = () => (
    <div className="relative min-w-0">
      {renderStepHeader()}
      {renderError()}
      {renderSuccess()}

      <form onSubmit={handleSubmit} className="mt-5 sm:mt-6" noValidate>
        {renderStepContent()}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:mt-7 sm:flex-row">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrevious}
              disabled={submitting}
              className="flex min-h-[48px] min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 sm:flex-1"
            >
              <ArrowLeft size={17} />
              Previous
            </button>
          ) : (
            <button
              type="button"
              onClick={openExitConfirmation}
              disabled={submitting}
              className="flex min-h-[48px] min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 sm:flex-1"
            >
              <ArrowLeft size={17} />
              Exit setup
            </button>
          )}

          <button
            type="submit"
            disabled={submitting || loadingSession}
            className="group flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Creating school...
              </>
            ) : step === 3 ? (
              <>
                Complete setup
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Check size={17} />
                </span>
              </>
            ) : (
              <>
                Continue
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 transition-transform group-hover:translate-x-1">
                  <ArrowRight size={17} />
                </span>
              </>
            )}
          </button>
        </div>
      </form>

      <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4">
        <ShieldCheck size={14} className="shrink-0 text-emerald-500" />
        <p className="text-center text-[10px] font-semibold text-slate-400">
          Your school information is securely processed.
        </p>
      </div>
    </div>
  );

  /* SESSION LOADER */
  if (loadingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-100 bg-white shadow-sm">
            <Loader2 size={25} className="animate-spin text-blue-600" />
          </div>
          <p className="mt-4 text-sm font-bold text-slate-600">
            Preparing your school setup...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#F8FAFC]">
      {/* BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-200/30 blur-[100px]" />
        <div className="absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-indigo-200/25 blur-[110px]" />
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(37,99,235,0.25) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* BACK BUTTON */}
      <button
        type="button"
        onClick={openExitConfirmation}
        disabled={submitting}
        className="fixed left-3 top-3 z-50 inline-flex items-center gap-2 rounded-xl border border-white bg-white/95 px-3 py-2 shadow-md shadow-slate-900/5 backdrop-blur-xl transition hover:border-blue-200 hover:text-blue-600 disabled:opacity-50 sm:left-6 sm:top-6 sm:px-4 sm:py-2.5"
      >
        <ArrowLeft size={17} />
        <span className="text-xs font-bold sm:text-sm">Back</span>
      </button>

      {/* DESKTOP */}
      <section className="relative hidden min-h-screen items-center px-5 py-8 lg:flex xl:px-8 xl:py-10">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)_minmax(440px,0.9fr)] items-center gap-8 xl:gap-14">
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="min-w-0"
          >
            <Logo />

            <div className="mt-8 xl:mt-12">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-extrabold text-blue-700 shadow-sm">
                <Sparkles size={15} className="text-blue-600" />
                SCHOOL MANAGEMENT PLATFORM
              </div>

              <h1 className="mt-5 text-4xl font-black leading-[1.13] tracking-[-0.045em] text-slate-950 xl:text-5xl 2xl:text-[58px]">
                Set up your
                <span className="block text-blue-600">
                  school with MaamulX.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500 xl:mt-5 xl:text-base xl:leading-8">
                Create your school workspace in a few simple steps. Bring
                student management, academics, staff and school operations
                together in one organized platform.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 xl:mt-9 xl:gap-4">
              {benefits.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08, duration: 0.35 }}
                    className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg hover:shadow-blue-900/5 xl:p-5"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 xl:h-11 xl:w-11">
                      <Icon size={21} />
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-500">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-7 flex items-center gap-4 border-t border-slate-200/80 pt-5 xl:mt-9">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-800">
                  Your school. Your workspace.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Secure school setup with MaamulX.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="w-full min-w-0"
          >
            <div className="mb-4 text-center xl:mb-5">
              <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold text-blue-700 shadow-sm">
                <GraduationCap size={15} />
                SCHOOL WORKSPACE SETUP
              </div>

              <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950 xl:mt-4 xl:text-3xl">
                Complete your school setup
              </h2>

              <p className="mt-1.5 text-sm text-slate-500">
                Follow the steps below to create your school workspace.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-[0_25px_80px_-30px_rgba(15,23,42,0.18)] xl:rounded-[30px] xl:p-7">
              <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-100/70 blur-[80px]" />
              <div className="relative min-w-0">{renderForm()}</div>
            </div>

            <div className="mt-4 text-center">
              <p className="text-sm text-slate-500">
                Need help?{" "}
                <button type="button" onClick={() => setSupportModalOpen(true)} className="font-extrabold text-blue-600 transition hover:text-blue-800">Contact support</button>
              </p>
              <p className="mt-3 text-[10px] font-medium text-slate-400">
                © {new Date().getFullYear()} MaamulX. All rights reserved.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MOBILE / TABLET */}
      <section className="relative flex min-h-screen w-full items-start justify-center px-3 pb-7 pt-20 sm:px-5 sm:pb-10 sm:pt-24 lg:hidden">
        <div className="w-full min-w-0 max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex justify-center sm:mb-7"
          >
            <Logo />
          </motion.div>

          <div className="mb-5 text-center sm:mb-7">
            <div className="mx-auto inline-flex max-w-full items-center gap-2 rounded-full border border-blue-100 bg-white/90 px-3 py-2 text-[9px] font-extrabold text-blue-700 shadow-sm sm:px-3.5 sm:text-xs">
              <Sparkles size={13} className="shrink-0 text-blue-600" />
              SCHOOL MANAGEMENT
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              SETUP
            </div>

            <h1 className="mt-4 text-[28px] font-black leading-tight tracking-[-0.045em] text-slate-950 sm:text-4xl">
              Build your school
              <span className="block text-blue-600">workspace.</span>
            </h1>

            <p className="mx-auto mt-2 max-w-md px-2 text-xs leading-6 text-slate-500 sm:mt-3 sm:text-sm">
              Complete a few details to get your school started with MaamulX.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative min-w-0 overflow-hidden rounded-[23px] border border-slate-200/80 bg-white p-4 shadow-[0_20px_65px_-30px_rgba(37,99,235,0.22)] sm:rounded-[30px] sm:p-7"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-100/70 blur-[75px]" />
            <div className="relative min-w-0">{renderForm()}</div>
          </motion.div>

          <footer className="mt-5 text-center sm:mt-7">
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Need help?{" "}
              <button type="button" onClick={() => setSupportModalOpen(true)} className="font-extrabold text-blue-600 transition hover:text-blue-800">Contact support</button>
            </p>

            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-medium text-slate-400">
              <CircleCheck size={12} className="text-emerald-500" />
              <span>Smarter Management. Greater Growth.</span>
            </div>

            <p className="mt-2 text-[10px] text-slate-400">
              © {new Date().getFullYear()} MaamulX. All rights reserved.
            </p>
          </footer>
        </div>
      </section>

      {/* CONTACT SUPPORT + SETUP GUIDE MODAL */}
      <AnimatePresence>
        {supportModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-md sm:p-5"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSupportModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="school-setup-support-title"
              className="my-auto w-full max-w-lg overflow-hidden rounded-[26px] border border-white/60 bg-white shadow-2xl shadow-slate-950/30"
            >
              <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-600 to-sky-500 px-5 py-5 text-white sm:px-6 sm:py-6">
                <div className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                      <Phone size={21} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-100">MaamulX assistance</p>
                      <h3 id="school-setup-support-title" className="mt-1 text-lg font-black sm:text-xl">Contact support</h3>
                      <p className="mt-1 text-xs leading-5 text-blue-100">We’re here to help you complete your school setup.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSupportModalOpen(false)}
                    aria-label="Close support modal"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/15 hover:text-white"
                  >
                    <X size={19} />
                  </button>
                </div>
              </div>

              <div className="max-h-[min(70vh,620px)] space-y-5 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
                <section>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h4 className="text-sm font-black text-slate-900">Platform support contact</h4>
                    {supportLoading && <Loader2 size={15} className="animate-spin text-blue-600" />}
                  </div>
                  {supportError ? (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs font-semibold leading-5 text-amber-700">{supportError}</p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {supportPhone ? (
                        <a href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`} className="flex min-w-0 items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-3 transition hover:border-blue-300 hover:bg-blue-50">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm"><Phone size={18} /></span>
                          <span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Call us</span><span className="mt-1 block break-all text-sm font-extrabold text-slate-800">{supportPhone}</span></span>
                        </a>
                      ) : null}
                      {supportEmail ? (
                        <a href={`mailto:${supportEmail}`} className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 transition hover:border-blue-200 hover:bg-blue-50/60">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm"><Mail size={18} /></span>
                          <span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Email us</span><span className="mt-1 block break-all text-sm font-extrabold text-slate-800">{supportEmail}</span></span>
                        </a>
                      ) : null}
                      {!supportLoading && !supportPhone && !supportEmail && (
                        <p className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs leading-5 text-slate-500">Support contact details have not been configured yet. Please try again later.</p>
                      )}
                    </div>
                  )}
                </section>

                <section>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><GraduationCap size={17} /></span>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">School setup guide</h4>
                      <p className="text-[11px] text-slate-400">Follow these four quick steps.</p>
                    </div>
                  </div>
                  <ol className="space-y-3">
                    {[
                      ["01", "Enter school information", "Add your school name, school type, main branch, phone number and location."],
                      ["02", "Enter school owner details", "Confirm the owner's full name and email address."],
                      ["03", "Configure currency and timezone", "Choose the currency and timezone your school will use for records and reports."],
                      ["04", "Review and complete registration", "Check the setup summary, then select Complete setup to create your school workspace."],
                    ].map(([number, title, description]) => (
                      <li key={number} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-[11px] font-black text-white shadow-sm shadow-blue-600/20">{number}</span>
                        <span className="min-w-0"><span className="block text-xs font-extrabold text-slate-800">{title}</span><span className="mt-1 block text-[11px] leading-5 text-slate-500">{description}</span></span>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-6">
                <span className="text-[10px] font-semibold text-slate-400">MaamulX School Setup</span>
                <button type="button" onClick={() => setSupportModalOpen(false)} className="min-h-[42px] rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700">Got it</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EXIT CONFIRMATION MODAL */}
      <AnimatePresence>
        {exitModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setExitModalOpen(false);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="my-auto w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <AlertCircle size={20} />
                  </div>
                  <h3 className="text-sm font-black text-slate-900 sm:text-base">
                    Leave school setup?
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setExitModalOpen(false)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="px-5 py-4 sm:px-6 sm:py-5">
                <p className="text-sm leading-7 text-slate-500">
                  Your school setup is not complete yet. If you leave now,
                  you will need to return and finish the remaining steps.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  onClick={() => setExitModalOpen(false)}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-extrabold text-slate-600 transition hover:bg-slate-100"
                >
                  Continue setup
                </button>

                <button
                  type="button"
                  onClick={leaveSetup}
                  className="min-h-[44px] rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-blue-700"
                >
                  Leave setup
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
