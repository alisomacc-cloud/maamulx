
import React, { useState, useEffect } from "react";
import {
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  KeyRound,
  Loader2,
  AlertCircle,
  LogOut,
  Sun,
  Moon,
  CheckCircle2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

export default function AgentChangePassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(true);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (
    type: "success" | "error",
    message: string
  ) => {
    setToast({ type, message });
  };


const handleChangePassword = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();
  setError("");
  setToast(null);

  if (password.length < 8) {
    showToast("error", "Password-ku waa inuu ugu yaraan 8 xaraf ahaadaa.");
    return;
  }

  if (password !== confirmPassword) {
    showToast("error", "Labada password isma laha.");
    return;
  }

  setLoading(true);

  try {
    // 1. Hel session-ka hadda jira
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!session?.access_token || !session.user?.email) {
      throw new Error(
        "Session-kaagu ma jiro. Fadlan dib u login samee."
      );
    }

    // 2. Wac Edge Function
    const { data, error: functionError } =
      await supabase.functions.invoke("change-agent-password", {
        body: {
          new_password: password,
        },
      });

    if (functionError) throw functionError;

    if (!data?.success) {
      throw new Error(
        data?.message || "Password-ka lama beddeli karin."
      );
    }

    // 3. Dib ugu login garee password-ka cusub
    const { data: loginData, error: loginError } =
      await supabase.auth.signInWithPassword({
        email: session.user.email,
        password: password,
      });

    if (loginError || !loginData.session) {
      throw new Error(
        "Password-ka waa la beddelay, laakiin dib-u-login-ku wuu fashilmay. Fadlan login ku samee password-ka cusub."
      );
    }

    // 4. Nadiifi fields
    setPassword("");
    setConfirmPassword("");

    // 5. Success notification
    showToast(
      "success",
      "Password-ka si guul leh ayaa loo beddelay. Dashboard-ka ayaa kuu furmaya."
    );

    // 6. Dashboard
    window.setTimeout(() => {
      navigate("/agent/dashboard", {
        replace: true,
      });
    }, 700);

  } catch (err) {
    console.error("Change password error:", err);

    const message =
      err instanceof Error
        ? err.message
        : "Wax khalad ah ayaa dhacay.";

    setError(message);
    showToast("error", message);
  } finally {
    setLoading(false);
  }
};

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate("/agent/login", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
      showToast("error", "Logout waa lagu guuldarraystay.");
    }
  };

  const inputClass = `
    w-full pl-12 pr-12 py-3.5 sm:py-4 rounded-xl
    border outline-none transition-all duration-200
    focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500
    ${
      darkMode
        ? "bg-[#0B1120]/80 border-slate-700 text-white placeholder:text-slate-500"
        : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
    }
  `;

  return (
    <div
      className={`relative min-h-screen min-h-[100dvh] flex items-center justify-center p-3 sm:p-5 md:p-8 transition-colors duration-300 overflow-hidden font-sans ${
        darkMode
          ? "bg-[#0B1120] text-[#F8FAFC]"
          : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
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
                  "radial-gradient(circle at 50% 50%, rgba(209, 250, 229, 1) 0%, rgba(16, 185, 129, 0.95) 25%, rgba(5, 150, 105, 0.5) 50%, rgba(11, 17, 32, 0) 75%)",
                boxShadow:
                  "inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(16, 185, 129, 0.6)",
              }}
            />

            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background:
                  "radial-gradient(circle, rgba(16, 185, 129, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(16, 185, 129, 0.4)",
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />

            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16, 185, 129, ${
              darkMode ? "0.22" : "0.08"
            }), transparent)`,
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode
                ? "rgba(255, 255, 255, 0.07)"
                : "rgba(15, 23, 42, 0.035)"
            } 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />

        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient
              id="agentWaveRibbonGrad"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="70%" stopColor="#10B981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.2" />
            </linearGradient>

            <filter
              id="agentGlow"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur
                stdDeviation={darkMode ? "6" : "2"}
                result="blur"
              />
              <feComposite
                in="SourceGraphic"
                in2="blur"
                operator="over"
              />
            </filter>
          </defs>

          <g
            filter="url(#agentGlow)"
            style={{
              stroke: "url(#agentWaveRibbonGrad)",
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
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 left-3 right-3 sm:left-auto sm:right-6 sm:w-full sm:max-w-sm z-[9999] animate-in slide-in-from-top-3 duration-300">
          <div
            className={`flex items-start gap-3 p-4 rounded-2xl border shadow-2xl backdrop-blur-xl ${
              toast.type === "success"
                ? "bg-emerald-50/95 border-emerald-200 text-emerald-800"
                : "bg-red-50/95 border-red-200 text-red-800"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            )}

            <p className="text-sm font-medium flex-1 break-words">
              {toast.message}
            </p>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="shrink-0 opacity-60 hover:opacity-100"
              aria-label="Close notification"
            >
              <X size={17} />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md mx-auto py-4 sm:py-8">
        {/* Theme Toggle */}
        <div className="flex justify-end mb-3">
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition ${
              darkMode
                ? "bg-white/5 border-white/10 text-emerald-300 hover:bg-white/10"
                : "bg-white border-slate-200 text-emerald-700 hover:bg-emerald-50"
            }`}
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>

        {/* Password Card */}
        <div
          className={`rounded-3xl border shadow-2xl backdrop-blur-xl p-5 sm:p-7 md:p-9 transition-colors duration-300 ${
            darkMode
              ? "bg-[#111827]/90 border-white/10 shadow-black/30"
              : "bg-white/95 border-slate-200 shadow-slate-300/40"
          }`}
        >
          {/* Logo Icon */}
          <div className="flex justify-center mb-5 sm:mb-6">
            <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <ShieldCheck className="w-9 h-9 sm:w-10 sm:h-10 text-emerald-500" />
              <div className="absolute -inset-1 rounded-2xl border border-emerald-400/10 animate-pulse" />
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-6 sm:mb-7">
            <h1
              className={`text-xl sm:text-2xl font-bold tracking-tight ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              Change Your Password
            </h1>

            <p
              className={`text-xs sm:text-sm mt-2 leading-relaxed ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Fadlan samee password cusub si aad u gasho Agent Dashboard-ka.
            </p>
          </div>

          {/* Information */}
          <div
            className={`mb-5 sm:mb-6 p-3.5 sm:p-4 rounded-xl border ${
              darkMode
                ? "bg-emerald-500/10 border-emerald-500/20"
                : "bg-emerald-50 border-emerald-100"
            }`}
          >
            <div className="flex gap-3">
              <KeyRound className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />

              <div>
                <p
                  className={`text-sm font-semibold ${
                    darkMode ? "text-emerald-300" : "text-emerald-800"
                  }`}
                >
                  Password update required
                </p>

                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    darkMode ? "text-emerald-400" : "text-emerald-700"
                  }`}
                >
                  Password-ka ku meelgaarka ah waa inaad ku beddeshaa mid
                  adiga kuu gaar ah.
                </p>
              </div>
            </div>
          </div>

          {/* Inline Error */}
          {error && (
            <div
              className={`mb-4 p-3 rounded-xl border text-sm flex items-start gap-2 ${
                darkMode
                  ? "bg-red-500/10 border-red-500/20 text-red-300"
                  : "bg-red-50 border-red-100 text-red-700"
              }`}
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="break-words">{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleChangePassword} className="space-y-4 sm:space-y-5">
            {/* New Password */}
            <div>
              <label
                className={`block text-xs sm:text-sm font-semibold mb-2 ${
                  darkMode ? "text-slate-300" : "text-slate-700"
                }`}
              >
                New Password
              </label>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  disabled={loading}
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 transition"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                className={`block text-xs sm:text-sm font-semibold mb-2 ${
                  darkMode ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Confirm New Password
              </label>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />

                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  disabled={loading}
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 transition"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Password Hint */}
            <div
              className={`flex items-start gap-2 text-xs leading-relaxed ${
                darkMode ? "text-slate-500" : "text-slate-500"
              }`}
            >
              <ShieldCheck size={15} className="shrink-0 mt-0.5 text-emerald-500" />
              <p>
                Isticmaal ugu yaraan 8 xaraf. Ha la wadaagin qof kale.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] sm:min-h-[52px] flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm sm:text-base font-semibold shadow-lg shadow-emerald-600/20 transition-all duration-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Updating Password...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  Update Password
                </>
              )}
            </button>
          </form>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loading}
            className={`w-full mt-5 flex items-center justify-center gap-2 text-sm font-medium transition disabled:opacity-50 ${
              darkMode
                ? "text-slate-400 hover:text-red-400"
                : "text-slate-500 hover:text-red-600"
            }`}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>

        {/* Footer */}
        <p
          className={`text-center text-[11px] sm:text-xs mt-5 ${
            darkMode ? "text-slate-500" : "text-slate-400"
          }`}
        >
          MaamulX Platform · Agent Security
        </p>
      </div>
    </div>
  );
}
