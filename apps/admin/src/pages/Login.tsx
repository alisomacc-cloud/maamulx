
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  Mail, Lock, Eye, EyeOff, Sun, Moon, ShieldCheck,
  ArrowRight, Loader2, KeyRound, CheckCircle2,
  AlertCircle, ArrowLeft, Sparkles, UserRound,
} from "lucide-react";

type LoginMode = "login" | "forgot";

const REMEMBER_KEY = "maamulx_remember_me";
const EMAIL_KEY = "maamulx_saved_email";

export const AdminLogin = () => {
  const navigate = useNavigate();

  const [mode, setMode] = useState<LoginMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isDark = darkMode;

  useEffect(() => {
    try {
      const remembered = localStorage.getItem(REMEMBER_KEY) === "true";
      const savedEmail = localStorage.getItem(EMAIL_KEY) || "";

      setRememberMe(remembered);
      if (remembered) setEmail(savedEmail);
    } catch (err) {
      console.warn("Unable to read remembered login:", err);
    }
  }, []);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleRememberChange = (checked: boolean) => {
    setRememberMe(checked);

    try {
      if (!checked) {
        localStorage.removeItem(REMEMBER_KEY);
        localStorage.removeItem(EMAIL_KEY);
      } else {
        localStorage.setItem(REMEMBER_KEY, "true");
        if (email.trim()) {
          localStorage.setItem(EMAIL_KEY, email.trim().toLowerCase());
        }
      }
    } catch (err) {
      console.warn("Remember me storage unavailable:", err);
    }
  };

  const saveRememberedEmail = (value: string) => {
    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_KEY, "true");
        localStorage.setItem(EMAIL_KEY, value.trim().toLowerCase());
      } else {
        localStorage.removeItem(REMEMBER_KEY);
        localStorage.removeItem(EMAIL_KEY);
      }
    } catch (err) {
      console.warn("Unable to save remembered email:", err);
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearMessages();

    const normalizedIdentifier = email.trim().toLowerCase();

    if (!normalizedIdentifier || !password) {
      setError("Please enter your email/username and password.");
      return;
    }

    setLoading(true);

    try {
      // Clear stale app profile before checking the new account.
      localStorage.removeItem("profile");
      localStorage.removeItem("platform_role");

      // Email login works for Super Admins and Agents.
      // Username login is resolved to the synthetic Auth email used by create-agent.
      let authEmail = normalizedIdentifier;

      if (!normalizedIdentifier.includes("@")) {
        const { data: usernameAgent, error: usernameError } = await supabase
          .from("platform_agents")
          .select("id, username, user_id, is_active")
          .ilike("username", normalizedIdentifier)
          .maybeSingle();

        if (usernameError) throw usernameError;

        if (!usernameAgent || !usernameAgent.user_id) {
          throw new Error("Username lama helin. Hubi username-kaaga.");
        }

        if (usernameAgent.is_active !== true) {
          throw new Error(
            "Your Agent account is inactive. Please contact Platform Support."
          );
        }

        // create-agent creates Agent Auth accounts with this email format.
        authEmail = `${usernameAgent.username.toLowerCase()}@agents.maamulx.invalid`;
      }

      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: authEmail,
          password,
        });

      if (authError) throw authError;

      const authUserId = authData.user?.id;
      if (!authUserId) {
        throw new Error("Unable to verify your account.");
      }

      // Remember the entered email or username only. Never store passwords.
      saveRememberedEmail(normalizedIdentifier);

      // 1. Check Super Admin first.
      const { data: adminData, error: adminError } = await supabase
        .from("users")
        .select(`
          id,
          name,
          status,
          is_super_admin,
          role_id,
          business_id,
          branch_id,
          roles (
            id,
            name
          )
        `)
        .eq("id", authUserId)
        .maybeSingle();

      if (adminError) throw adminError;

      if (adminData?.is_super_admin === true) {
        if (
          adminData.status &&
          adminData.status.toLowerCase() !== "active"
        ) {
          throw new Error(
            "Your Super Admin account is inactive. Please contact support."
          );
        }

        const adminProfile = {
          ...adminData,
          account_type: "super_admin",
          platform_role: "super_admin",
          is_super_admin: true,
          is_agent: false,
        };

        localStorage.setItem("profile", JSON.stringify(adminProfile));
        localStorage.setItem("platform_role", "super_admin");

        navigate("/dashboard", { replace: true });
        return;
      }

  // 2. If not Super Admin, check Agent.
const { data: agentData, error: agentError } = await supabase
  .from("platform_agents")
  .select(`
    id,
    full_name,
    referral_code,
    email,
    phone,
    username,
    is_active,
    user_id,
    must_change_password
  `)
  .eq("user_id", authUserId)
  .maybeSingle();

if (agentError) throw agentError;

if (agentData) {
        if (agentData.is_active !== true) {
          throw new Error(
            "Your Agent account is inactive. Please contact Platform Support."
          );
        }

        // Save Agent profile for the app's existing auth flow.
        const agentProfile = {
          ...agentData,
          account_type: "agent",
          platform_role: "agent",
          is_super_admin: false,
          is_agent: true,
        };

        localStorage.setItem("profile", JSON.stringify(agentProfile));
        localStorage.setItem("platform_role", "agent");

        // Force password change when the database flag is true.
        if (agentData.must_change_password === true) {
          navigate("/agent/change-password", { replace: true });
        } else {
          navigate("/agent/dashboard", { replace: true });
        }

        return;
      }

      // Account is neither Super Admin nor Agent.
      await supabase.auth.signOut();
      localStorage.removeItem("profile");
      localStorage.removeItem("platform_role");

      throw new Error(
        "Access denied. This portal is only for Platform Admins and invited Agents."
      );
    } catch (err: any) {
      console.error("Login error:", err);

      // Do not leave an unauthorized or partially authenticated session.
      await supabase.auth.signOut().catch(() => undefined);
      localStorage.removeItem("profile");
      localStorage.removeItem("platform_role");

      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    clearMessages();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);

    try {
      const redirectTo = `${window.location.origin}/reset-password`;

      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo,
        });

      if (resetError) throw resetError;

      setSuccess(
        "If this email is registered with a recoverable account, password reset instructions will be sent. Please check your inbox and spam folder."
      );
    } catch (err: any) {
      console.error("Password reset error:", err);
      setError(
        err?.message || "Unable to send password reset email."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `h-14 w-full min-w-0 rounded-xl border text-sm outline-none transition-all focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 ${
    isDark
      ? "border-white/10 bg-white/[0.04] text-white placeholder:text-slate-600"
      : "border-slate-200 bg-slate-50/70 text-slate-900 placeholder:text-slate-400"
  }`;

  const labelClass = `mb-2 block text-sm font-semibold ${
    isDark ? "text-slate-200" : "text-slate-700"
  }`;

  return (
    <div
      className={`min-h-screen w-full flex items-center justify-center relative overflow-hidden px-4 py-8 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDark ? "bg-[#07130F] text-white" : "bg-[#F5F8F6] text-slate-900"
      }`}
    >
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute -top-40 -left-40 h-[420px] w-[420px] rounded-full blur-[110px] ${
            isDark ? "bg-emerald-500/15" : "bg-emerald-400/20"
          }`}
        />
        <div
          className={`absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full blur-[120px] ${
            isDark ? "bg-green-500/10" : "bg-green-300/20"
          }`}
        />
        <div
          className={`absolute inset-0 opacity-[0.035] ${
            isDark ? "bg-white" : "bg-emerald-950"
          }`}
          style={{
            backgroundImage:
              "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "25px 25px",
          }}
        />
      </div>

      {/* Theme toggle */}
      <button
        type="button"
        onClick={() => setDarkMode((v) => !v)}
        aria-label="Toggle theme"
        className={`absolute top-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-xl border transition-all ${
          isDark
            ? "border-white/10 bg-white/5 text-amber-300 hover:bg-white/10"
            : "border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
        }`}
      >
        {isDark ? <Sun size={19} /> : <Moon size={19} />}
      </button>

      <div className="relative z-10 w-full max-w-[1080px]">
        <div
          className={`grid overflow-hidden rounded-[28px] border shadow-2xl lg:grid-cols-2 ${
            isDark
              ? "border-white/10 bg-[#0D1B15]/95 shadow-black/30"
              : "border-white bg-white shadow-slate-200/70"
          }`}
        >
          {/* Branding panel */}
          <div className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-800 to-[#064E3B] p-10 text-white lg:flex xl:p-12">
            <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
            <div className="absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-2xl" />

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur">
                  <ShieldCheck size={27} className="text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight">
                    MaamulX
                  </h1>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-100/75">
                    Platform Management
                  </p>
                </div>
              </div>

              <div className="mt-24 max-w-md">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-emerald-50 backdrop-blur">
                  <Sparkles size={14} />
                  Secure Platform Access
                </div>
                <h2 className="text-4xl font-bold leading-[1.2] tracking-tight xl:text-[46px]">
                  Manage your
                  <span className="block text-emerald-200">
                    business ecosystem.
                  </span>
                </h2>
                <p className="mt-6 max-w-sm text-[15px] leading-7 text-emerald-50/80">
                  One secure platform for managing businesses, subscriptions,
                  agents, payments and your entire MaamulX ecosystem.
                </p>
              </div>
            </div>

            <div className="relative z-10">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur-sm">
                  <ShieldCheck size={20} className="mb-3 text-emerald-200" />
                  <p className="text-sm font-bold">Secure Access</p>
                  <p className="mt-1 text-xs text-emerald-100/70">
                    Protected accounts
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur-sm">
                  <UserRound size={20} className="mb-3 text-emerald-200" />
                  <p className="text-sm font-bold">Role Based</p>
                  <p className="mt-1 text-xs text-emerald-100/70">
                    Admin & Agent portals
                  </p>
                </div>
              </div>
              <p className="mt-8 text-xs text-emerald-100/50">
                © {new Date().getFullYear()} MaamulX. All rights reserved.
              </p>
            </div>
          </div>

          {/* Form panel */}
          <div className="flex min-w-0 flex-col justify-center px-5 py-10 sm:px-10 sm:py-12 lg:px-12 xl:px-14">
            <div className="mb-9 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-lg shadow-emerald-700/20">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">
                  MaamulX
                </h1>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                  Platform Management
                </p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[420px]">
              {mode === "login" ? (
                <>
                  <div className="mb-8">
                    <div
                      className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${
                        isDark
                          ? "bg-emerald-400/10 text-emerald-300"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      <Lock size={23} />
                    </div>
                    <h2 className="text-3xl font-extrabold tracking-tight sm:text-[34px]">
                      Welcome back
                    </h2>
                    <p className={`mt-2 text-sm leading-6 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}>
                      Sign in to access your MaamulX platform account.
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                      <label htmlFor="login-email" className={labelClass}>
                        Email address or Agent username
                      </label>
                      <div className="relative">
                        <UserRound
                          size={18}
                          className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                            isDark ? "text-slate-500" : "text-slate-400"
                          }`}
                        />
                        <input
                          id="login-email"
                          type="text"
                          autoComplete="username"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearMessages();
                            if (rememberMe) {
                              try {
                                localStorage.setItem(
                                  EMAIL_KEY,
                                  e.target.value.trim().toLowerCase()
                                );
                              } catch {}
                            }
                          }}
                          placeholder="Email or username (e.g. Ahmed.agent)"
                          required
                          className={`${inputClass} pl-11 pr-4`}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="login-password" className={labelClass}>
                        Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={18}
                          className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                            isDark ? "text-slate-500" : "text-slate-400"
                          }`}
                        />
                        <input
                          id="login-password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            clearMessages();
                          }}
                          placeholder="Enter your password"
                          required
                          className={`${inputClass} pl-11 pr-12`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                            isDark
                              ? "text-slate-500 hover:text-white"
                              : "text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => handleRememberChange(e.target.checked)}
                          className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-emerald-600"
                        />
                        <span className={`text-sm ${
                          isDark ? "text-slate-400" : "text-slate-600"
                        }`}>
                          Remember me
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          clearMessages();
                        }}
                        className="text-xs font-bold text-emerald-600 transition hover:text-emerald-500"
                      >
                        Forgot password?
                      </button>
                    </div>

                    {error && (
                      <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-500">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <p className="leading-5">{error}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="group flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={19} className="animate-spin" />
                          Signing in...
                        </>
                      ) : (
                        <>
                          Sign in to Dashboard
                          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </button>
                  </form>

                  <div className={`my-7 flex items-center gap-3 text-xs ${
                    isDark ? "text-slate-600" : "text-slate-400"
                  }`}>
                    <div className={`h-px flex-1 ${
                      isDark ? "bg-white/10" : "bg-slate-200"
                    }`} />
                    SECURE PLATFORM ACCESS
                    <div className={`h-px flex-1 ${
                      isDark ? "bg-white/10" : "bg-slate-200"
                    }`} />
                  </div>

                  <div className={`flex items-center justify-center gap-2 text-xs ${
                    isDark ? "text-slate-500" : "text-slate-500"
                  }`}>
                    <ShieldCheck size={15} className="text-emerald-600" />
                    Authorized Super Admins and invited Agents only
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      clearMessages();
                    }}
                    className={`mb-8 inline-flex items-center gap-2 text-sm font-semibold transition ${
                      isDark
                        ? "text-slate-400 hover:text-white"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <ArrowLeft size={17} />
                    Back to login
                  </button>

                  <div className="mb-8">
                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${
                      isDark
                        ? "bg-emerald-400/10 text-emerald-300"
                        : "bg-emerald-50 text-emerald-700"
                    }`}>
                      <KeyRound size={23} />
                    </div>
                    <h2 className="text-3xl font-extrabold tracking-tight">
                      Forgot password?
                    </h2>
                    <p className={`mt-3 text-sm leading-6 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}>
                      Enter the real email address linked to your account.
                      We will send you a secure password reset link.
                    </p>
                  </div>

                  <form onSubmit={handleForgotPassword} className="space-y-5">
                    <div>
                      <label htmlFor="forgot-email" className={labelClass}>
                        Email address
                      </label>
                      <div className="relative">
                        <Mail
                          size={18}
                          className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                            isDark ? "text-slate-500" : "text-slate-400"
                          }`}
                        />
                        <input
                          id="forgot-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearMessages();
                          }}
                          placeholder="Enter your registered email"
                          required
                          className={`${inputClass} pl-11 pr-4`}
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-500">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <p className="leading-5">{error}</p>
                      </div>
                    )}

                    {success && (
                      <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-sm text-emerald-600">
                        <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                        <p className="leading-5">{success}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition-all hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={19} className="animate-spin" />
                          Sending reset link...
                        </>
                      ) : (
                        <>
                          Send reset link
                          <ArrowRight size={18} />
                        </>
                      )}
                    </button>
                  </form>

                  <p className={`mt-7 text-center text-xs leading-5 ${
                    isDark ? "text-slate-500" : "text-slate-400"
                  }`}>
                    If you do not receive the email, check your spam folder
                    or contact Platform Support.
                  </p>
                </>
              )}

              <div className={`mt-10 border-t pt-5 text-center text-xs ${
                isDark
                  ? "border-white/10 text-slate-600"
                  : "border-slate-100 text-slate-400"
              }`}>
                Powered by{" "}
                <span className="font-bold text-emerald-600">MaamulX</span>
                <span className="mx-2">•</span>
                Platform Control Center
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
