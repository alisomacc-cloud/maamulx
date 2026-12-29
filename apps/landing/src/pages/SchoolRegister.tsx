
import { FormEvent, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
  ShieldCheck,
  CircleCheck,
  AlertCircle,
  Users,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Tag,
  BadgeCheck,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import landingPageLogo from "../assets/landingpagelogo.png";

const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message);
  }

  return "Something went wrong. Please try again.";
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm font-medium text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60";

const benefits = [
  {
    icon: Users,
    title: "Student Management",
    description: "Manage student records, admissions and profiles.",
  },
  {
    icon: BookOpen,
    title: "Academic Management",
    description: "Organize classes, grades and subjects.",
  },
  {
    icon: CalendarDays,
    title: "Smart Timetable",
    description: "Manage school schedules and academic periods.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Reports & Insights",
    description: "Monitor school activities and performance.",
  },
];

export default function SchoolRegister() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");

  const [referralVerified, setReferralVerified] = useState(false);
  const [referralLoading, setReferralLoading] = useState(false);
  const [referralError, setReferralError] = useState("");
  const [referralSuccess, setReferralSuccess] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmationRequired, setConfirmationRequired] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const passwordStrength = useMemo(() => {
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
  }, [password]);

  const passwordStrengthLabel = useMemo(() => {
    if (!password) return "";
    if (passwordStrength <= 2) return "Weak";
    if (passwordStrength <= 3) return "Fair";
    if (passwordStrength === 4) return "Good";
    return "Strong";
  }, [password, passwordStrength]);

  const passwordStrengthColor = useMemo(() => {
    if (passwordStrength <= 2) return "bg-red-500";
    if (passwordStrength <= 3) return "bg-amber-500";
    if (passwordStrength === 4) return "bg-blue-500";
    return "bg-emerald-500";
  }, [passwordStrength]);

  // VERIFY AGENT REFERRAL CODE
  async function handleVerifyReferral() {
  const cleanCode = referralCode.trim().toUpperCase();

  setReferralError("");
  setReferralSuccess("");
  setReferralVerified(false);

  if (!cleanCode) {
    setReferralError("Please enter a referral code first.");
    return;
  }

  if (referralLoading || loading) return;

  try {
    setReferralLoading(true);

    const { data, error: rpcError } = await supabase.rpc(
      "is_active_platform_referral_code",
      {
        p_referral_code: cleanCode,
      }
    );

    if (rpcError) {
      console.error("Referral verification error:", rpcError);
      throw new Error("Unable to verify code. Please try again.");
    }

    // Prevent stale verification from validating a changed code.
    if (referralCode.trim().toUpperCase() !== cleanCode) {
      return;
    }

    if (data !== true) {
      throw new Error(
        "Invalid or inactive referral code. Please check the code."
      );
    }

    setReferralVerified(true);
    setReferralSuccess("Referral code verified successfully.");
  } catch (err) {
    setReferralVerified(false);
    setReferralError(getErrorMessage(err));
  } finally {
    setReferralLoading(false);
  }
}
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const cleanName = fullName.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();
    
    const cleanReferralCode = referralCode.trim().toUpperCase();

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (cleanName.length > 100) {
      setError("Your name is too long. Please use fewer than 100 characters.");
      return;
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match. Please check again.");
      return;
    }

    // A supplied referral code must be verified first.
    if (cleanReferralCode && !referralVerified) {
      setError("Please verify your referral code or remove it to continue.");
      return;
    }

    try {
      setLoading(true);

      // Recheck on submit to prevent using an inactive code.
      if (cleanReferralCode) {
        const { data: isValidAgent, error: referralError } =
          await supabase.rpc("is_active_platform_referral_code", {
            p_referral_code: cleanReferralCode,
          });

        if (referralError) {
          throw new Error(
            "Unable to verify referral code. Please try again."
          );
        }

        if (isValidAgent !== true) {
          setReferralVerified(false);
          setReferralSuccess("");
          throw new Error(
            "This referral code is no longer active. Please verify another code."
          );
        }
      }

      const {
        data: { user, session },
        error: signUpError,
      } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
            name: cleanName,
            owner_name: cleanName,
            referral_code: cleanReferralCode || null,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (!user) {
        throw new Error(
          "Your account could not be created. Please try again."
        );
      }

      if (user.identities && user.identities.length === 0) {
        throw new Error(
          "An account with this email may already exist. Please sign in or use another email address."
        );
      }

      if (session) {
        navigate("/register/school/setup", { replace: true });
        return;
      }

      const {
        data: { session: currentSession },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (currentSession) {
        navigate("/register/school/setup", { replace: true });
        return;
      }

      setRegisteredEmail(cleanEmail);
      setConfirmationRequired(true);
    } catch (err) {
      console.error("School registration failed:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const renderLogo = () => (
    <Link to="/" className="inline-flex items-center gap-2.5">
      <img
        src={landingPageLogo}
        alt="MaamulX"
        className="h-10 w-auto max-w-[115px] object-contain mix-blend-multiply"
      />
      <span className="text-2xl font-black tracking-tight text-slate-950">
        Maamul<span className="text-blue-600">X</span>
      </span>
    </Link>
  );

  const renderPasswordField = ({
    label,
    id,
    value,
    onChange,
    visible,
    onToggle,
    placeholder,
  }: {
    label: string;
    id: string;
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    onToggle: () => void;
    placeholder: string;
  }) => (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-bold text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <Lock
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          required
          minLength={id === "password" ? 8 : undefined}
          disabled={loading}
          className={inputClass}
        />

        <button
          type="button"
          onClick={onToggle}
          disabled={loading}
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  const renderRegistrationForm = () => (
    <div className="relative">
      <AnimatePresence mode="wait">
        {confirmationRequired ? (
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="py-5 text-center sm:py-8"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-emerald-100 bg-emerald-50">
              <Mail size={35} className="text-emerald-600" />
            </div>

            <h2 className="mt-6 text-2xl font-black text-slate-950">
              Check your email
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-500">
              Your account has been created. Please confirm your email
              address before continuing with your school setup.
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-3">
              <Mail size={16} className="shrink-0 text-blue-600" />
              <span className="break-all text-sm font-bold text-blue-800">
                {registeredEmail}
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 p-4 text-left">
              <p className="text-xs font-semibold leading-6 text-amber-800">
                If you don't see the confirmation email, check your spam
                or junk folder.
              </p>
            </div>

            <a
              href={`${SCHOOL_APP_URL}/login`}
              className="mt-7 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              Go to Sign in
              <ArrowRight size={17} />
            </a>

            <button
              type="button"
              onClick={() => {
                setConfirmationRequired(false);
                setPassword("");
                setConfirmPassword("");
              }}
              className="mt-5 text-xs font-bold text-slate-500 transition hover:text-blue-600"
            >
              Back to registration
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="registration"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 sm:h-14 sm:w-14">
                <GraduationCap size={27} className="text-blue-600" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-blue-600 sm:text-xs">
                  Step 1 of 2
                </p>
                <h2 className="mt-1 text-base font-black text-slate-950 sm:text-lg">
                  Account information
                </h2>
              </div>

              <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700 sm:text-xs">
                50% complete
              </span>
            </div>

            <div className="mt-6 flex gap-2">
              <div className="h-1.5 flex-1 rounded-full bg-blue-600" />
              <div className="h-1.5 flex-1 rounded-full bg-slate-200" />
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -5 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-5 overflow-hidden"
                >
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
                  >
                    <AlertCircle
                      size={18}
                      className="mt-0.5 shrink-0 text-red-600"
                    />
                    <p className="text-xs font-semibold leading-6 text-red-700 sm:text-sm">
                      {error}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {/* FULL NAME */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Full name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(event) => {
                      setFullName(event.target.value);
                      if (error) setError("");
                    }}
                    placeholder="e.g. Ahmed Mohamed"
                    autoComplete="name"
                    maxLength={100}
                    required
                    disabled={loading}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (error) setError("");
                    }}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    disabled={loading}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              {renderPasswordField({
                label: "Password",
                id: "password",
                value: password,
                onChange: (value) => {
                  setPassword(value);
                  if (error) setError("");
                },
                visible: showPassword,
                onToggle: () => setShowPassword((value) => !value),
                placeholder: "Create a strong password",
              })}

              {password.length > 0 && (
                <div className="-mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400">
                      Password strength
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-600">
                      {passwordStrengthLabel}
                    </span>
                  </div>

                  <div className="mt-2 flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((item) => (
                      <div
                        key={item}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          item <= passwordStrength
                            ? passwordStrengthColor
                            : "bg-slate-100"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* CONFIRM PASSWORD */}
              <div>
                {renderPasswordField({
                  label: "Confirm password",
                  id: "confirmPassword",
                  value: confirmPassword,
                  onChange: (value) => {
                    setConfirmPassword(value);
                    if (error) setError("");
                  },
                  visible: showConfirmPassword,
                  onToggle: () =>
                    setShowConfirmPassword((value) => !value),
                  placeholder: "Enter your password again",
                })}

                {confirmPassword && (
                  <p
                    className={`mt-2 flex items-center gap-1.5 text-[10px] font-bold ${
                      password === confirmPassword
                        ? "text-emerald-600"
                        : "text-red-500"
                    }`}
                  >
                    {password === confirmPassword ? (
                      <>
                        <CheckCircle2 size={13} />
                        Passwords match
                      </>
                    ) : (
                      <>
                        <AlertCircle size={13} />
                        Passwords do not match
                      </>
                    )}
                  </p>
                )}
              </div>

              {/* AGENT REFERRAL CODE */}
              <div>
                <label
                  htmlFor="referralCode"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Agent Referral Code
                  <span className="ml-2 text-xs font-medium text-slate-400">
                    (Optional)
                  </span>
                </label>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative min-w-0 flex-1">
                    <Tag
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="referralCode"
                      type="text"
                      value={referralCode}
                     onChange={(event) => {
  const value = event.target.value.toUpperCase();

  setReferralCode(value);
  setReferralVerified(false);
  setReferralSuccess("");
  setReferralError("");

  if (error) setError("");
}}
                      placeholder="e.g. AHMED2026"
                      autoComplete="off"
                      autoCapitalize="characters"
                      maxLength={50}
                      disabled={loading}
                      className={`${inputClass} ${
                        referralVerified
                          ? "border-emerald-300 bg-emerald-50/50 focus:border-emerald-500 focus:ring-emerald-500/10"
                          : ""
                      }`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleVerifyReferral}
                    disabled={
                      loading ||
                      referralLoading ||
                      !referralCode.trim() ||
                      referralVerified
                    }
                    className={`flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold transition-all disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[115px] ${
                      referralVerified
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "bg-blue-600 text-white shadow-lg shadow-blue-600/15 hover:bg-blue-700"
                    }`}
                  >
                    {referralLoading ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Checking
                      </>
                    ) : referralVerified ? (
                      <>
                        <BadgeCheck size={17} />
                        Verified
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={17} />
                        Verify
                      </>
                    )}
                  </button>
                </div>

                {referralSuccess && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                    <CheckCircle2 size={14} />
                    {referralSuccess}
                  </p>
                )}

                {referralError && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-600">
                    <AlertCircle size={14} />
                    {referralError}
                  </p>
                )}

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  If an agent referred you to MaamulX, enter their referral
                  code and verify it. This field is optional.
                </p>
              </div>

              {/* OWNER INFO */}
              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                    <ShieldCheck size={18} />
                  </div>

                  <div>
                    <p className="text-xs font-extrabold text-slate-800">
                      School owner account
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                      This account will establish ownership of your school.
                      You can add administrators, teachers and other staff
                      during school setup.
                    </p>
                  </div>
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={
                  loading ||
                  referralLoading ||
                  !fullName.trim() ||
                  !email.trim() ||
                  password.length < 8 ||
                  password !== confirmPassword ||
                  (!!referralCode.trim() && !referralVerified)
                }
                className="group flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating your account...
                  </>
                ) : (
                  <>
                    Continue to School Setup
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 transition-transform group-hover:translate-x-1">
                      <ArrowRight size={17} />
                    </span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-5">
              <ShieldCheck size={14} className="text-emerald-500" />
              <p className="text-[10px] font-semibold text-slate-400">
                Your account information is securely processed.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F8FAFC]">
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
      <Link
        to="/register"
        className="group fixed left-3 top-3 z-50 inline-flex items-center gap-2 rounded-xl border border-white bg-white/95 px-3 py-2 shadow-md shadow-slate-900/5 backdrop-blur-xl transition hover:border-blue-200 hover:text-blue-600 sm:left-6 sm:top-6 sm:px-4 sm:py-2.5"
      >
        <ArrowLeft size={17} />
        <span className="text-xs font-bold sm:text-sm">Back</span>
      </Link>

      {/* DESKTOP VIEW */}
      <section className="relative hidden min-h-screen items-center justify-center px-8 py-16 lg:flex">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_0.9fr] items-center gap-12 xl:gap-20">
          {/* LEFT SIDE */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="relative"
          >
            {renderLogo()}

            <div className="mt-16 max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-extrabold text-blue-700 shadow-sm">
                <Sparkles size={15} className="text-blue-600" />
                SCHOOL MANAGEMENT PLATFORM
              </div>

              <h1 className="mt-7 text-5xl font-black leading-[1.13] tracking-[-0.045em] text-slate-950 xl:text-[58px]">
                Build a smarter
                <span className="block text-blue-600">
                  school with MaamulX.
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-base leading-8 text-slate-500">
                Bring your school's daily operations together in one
                organized platform. Create your owner account and start
                building your school workspace.
              </p>
            </div>

            {/* BENEFITS */}
            <div className="mt-11 grid grid-cols-2 gap-4">
              {benefits.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08, duration: 0.35 }}
                    className="rounded-2xl border border-white bg-white/80 p-5 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg hover:shadow-blue-900/5"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Icon size={21} />
                    </div>

                    <h3 className="mt-4 text-sm font-extrabold text-slate-900">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* TRUST */}
            <div className="mt-10 flex items-center gap-4 border-t border-slate-200/80 pt-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck size={22} />
              </div>

              <div>
                <p className="text-sm font-extrabold text-slate-800">
                  Your school. Your workspace.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Secure account creation with Supabase authentication.
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT SIDE - FORM */}
          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="w-full"
          >
            <div className="mb-6 text-center">
              <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold text-blue-700 shadow-sm">
                <GraduationCap size={15} />
                Create your school account
              </div>

              <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-950">
                Get started today
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Enter your details to create your owner account.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-[30px] border border-slate-200/80 bg-white p-8 shadow-[0_25px_80px_-30px_rgba(15,23,42,0.18)] xl:p-9">
              <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-100/70 blur-[80px]" />
              <div className="relative">
                {renderRegistrationForm()}
              </div>
            </div>

            <div className="mt-7 text-center">
              <p className="text-sm text-slate-500">
                Already have an account?{" "}
                <a
                  href={`${SCHOOL_APP_URL}/login`}
                  className="font-extrabold text-blue-600 transition hover:text-blue-800"
                >
                  Sign in
                </a>
              </p>

              <p className="mt-5 text-[10px] font-medium text-slate-400">
                © {new Date().getFullYear()} MaamulX. All rights reserved.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MOBILE / TABLET VIEW */}
      <section className="relative flex min-h-screen items-start justify-center px-4 pb-8 pt-24 sm:px-6 sm:pb-12 sm:pt-28 lg:hidden">
        <div className="w-full max-w-xl">
          {/* MOBILE LOGO */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-7 flex justify-center"
          >
            {renderLogo()}
          </motion.div>

          {/* MOBILE HEADING */}
          <div className="mb-7 text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/90 px-3.5 py-2 text-[10px] font-extrabold text-blue-700 shadow-sm sm:text-xs">
              <Sparkles size={14} className="text-blue-600" />
              SCHOOL MANAGEMENT
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              REGISTRATION
            </div>

            <h1 className="mt-5 text-[30px] font-black leading-tight tracking-[-0.045em] text-slate-950 sm:text-4xl">
              Create your school
              <span className="block text-blue-600">
                owner account.
              </span>
            </h1>

            <p className="mx-auto mt-3 max-w-md px-2 text-sm leading-6 text-slate-500">
              Start with your personal account. Next, provide your school
              details and create your workspace.
            </p>
          </div>

          {/* MOBILE FORM CARD */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative overflow-hidden rounded-[25px] border border-slate-200/80 bg-white p-5 shadow-[0_20px_65px_-30px_rgba(37,99,235,0.22)] sm:rounded-[30px] sm:p-8"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-100/70 blur-[75px]" />
            <div className="relative">
              {renderRegistrationForm()}
            </div>
          </motion.div>

          {/* MOBILE FOOTER */}
          <footer className="mt-7 text-center">
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Already have an account?{" "}
              <a
                href={`${SCHOOL_APP_URL}/login`}
                className="font-extrabold text-blue-600 transition hover:text-blue-800"
              >
                Sign in
              </a>
            </p>

            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-medium text-slate-400">
              <CircleCheck size={12} className="text-emerald-500" />
              <span>Smarter Management. Greater Growth.</span>
            </div>

            <p className="mt-2 text-[10px] text-slate-400">
              © {new Date().getFullYear()} MaamulX. All rights reserved.
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}
