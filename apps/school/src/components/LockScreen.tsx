import React, { useState } from "react";
import { 
  Lock, 
  Sun, 
  Moon, 
  Globe, 
  ShieldCheck, 
  LogOut, 
  KeyRound, 
  ShieldAlert, 
  LockKeyhole, 
  Cpu, 
  Wifi, 
  WifiOff 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../lib/authStore";
import { useApp, Language } from "../contexts/appContext";

const translations = {
  so: {
    title: "App-ka waa Laxidhay",
    desc: "Amniga si loo dhowro darteed, geli 4-ta lambar ee PIN-kaaga.",
    placeholder: "Geli 4-da PIN",
    errorMsg: "PIN-ku waa khalad. Dib u tijaabi.",
    unlockBtn: "Fur App-ka",
    forgotPin: "Ma ilowday PIN-kaagii?",
    signOut: "Ka bax Akoonka",
    onlineStatus: "Khadka waad ku jirtaa",
    offlineStatus: "Khadka kuma jirtid",
    secTitle: "Ilaalinta & Amniga Xogta",
    secSubtitle: "Sirta MaamulX & Nidaamka Amniga",
    secPoint1Title: "Amniga Nidaamka Maxalliga ah",
    secPoint1Desc: "Xogtaada session-ka waa la xifdiyay si aanay qaar ka mid ah xogtaada xasaasiga ah ugu muuqan dadka kale.",
    secPoint2Title: "PIN-ka Dhowrista Dhaqsaha Ah",
    secPoint2Desc: "PIN-ku wuxuu ka hortagayaa in shaashaddaada la isticmaalo marka aad ka fogaato kombuyuutarka ama mobilka.",
    secPoint3Title: "Xaqiijinta Furaha Sirta ah",
    secPoint3Desc: "Haddii aad ilowdo PIN-ka, waxaad toos dib ugu samaysan kartaa Password-kaaga guud si aad amniga u soo celiso.",
  },
  en: {
    title: "App is Locked",
    desc: "For security reasons, enter your 4-digit PIN.",
    placeholder: "Enter 4-digit PIN",
    errorMsg: "Invalid PIN. Please try again.",
    unlockBtn: "Unlock App",
    forgotPin: "Forgot PIN?",
    signOut: "Sign Out",
    onlineStatus: "Online",
    offlineStatus: "Offline Access",
    secTitle: "Security & Data Protection",
    secSubtitle: "MaamulX Encryption & Security System",
    secPoint1Title: "Local Session Protection",
    secPoint1Desc: "Your active session is fully encrypted to prevent unauthorized access to sensitive business operations.",
    secPoint2Title: "Quick Access Guard",
    secPoint2Desc: "The PIN lock ensures instantly protected screen lock whenever you step away from your workstation.",
    secPoint3Title: "Password Recovery Sync",
    secPoint3Desc: "Forgot your local PIN? Reset through your main account credentials securely at any time.",
  },
  am: {
    title: "መተግበሪያው ተቆልፏል",
    desc: "ለደህንነት ሲባል ባለ 4 አኃዝ ፒንዎን ያስገቡ።",
    placeholder: "ባለ 4 አኃዝ ፒን",
    errorMsg: "የተሳሳተ ፒን ነው። እባክዎ እንደገና ይሞክሩ።",
    unlockBtn: "መተግበሪያውን ክፈት",
    forgotPin: "ፒን ረስተዋል?",
    signOut: "ይውጡ",
    onlineStatus: "ኦንላይን",
    offlineStatus: "ኦፍላይን",
    secTitle: "የውሂብ ደህንነት ጥበቃ",
    secSubtitle: "የአስተዳደር ኤክስ ምስጠራ እና ደህንነት ስርዓት",
    secPoint1Title: "የአካባቢያዊ ክፍለ-ጊዜ ጥበቃ",
    secPoint1Desc: "የተፈቀደላቸው ተጠቃሚዎች ብቻ መተግበሪያውን እንዲጠቀሙ ውሂብዎ በከፍተኛ ደህንነት የተጠበቀ ነው።",
    secPoint2Title: "ፈጣን የፒን ጥበቃ",
    secPoint2Desc: "ከስራ ገበታዎ ሲርቁ መተግበሪያውን ፈጣን በሆነ መንገድ ለመቆለፍ ይረዳል።",
    secPoint3Title: "የይለፍ ቃል ዳግም ማቀናበር",
    secPoint3Desc: "ፒን ኮድዎን ካረሱ በዋናው የይለፍ ቃልዎ አማካኝነት በቀላሉ ማስተካከል ይችላሉ።",
  },
};

export function LockScreen() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const navigate = useNavigate();
  const { unlockApp, user, signOut } = useAuthStore();
  const { darkMode, toggleTheme, language, setLanguage, isOnline } = useApp();

  const t = translations[language as keyof typeof translations] || translations.so;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const savedPin = localStorage.getItem("maamulx_user_pin") || "1234";

    if (pin === savedPin) {
      unlockApp(pin);
    } else {
      const success = unlockApp(pin);
      if (!success) {
        setError(true);
        setPin("");
      }
    }
  };

  const handleForgotPin = () => {
    unlockApp(localStorage.getItem("maamulx_user_pin") || "1234");
    navigate("/change-password");
  };

  const handleSignOut = () => {
    if (window.confirm(language === "so" ? "Ma hubsataa inaad ka baxayso akoonka?" : "Are you sure you want to sign out?")) {
      signOut();
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[99999] p-4 sm:p-6 md:p-10 flex items-center justify-center transition-colors duration-300 overflow-y-auto font-sans ${
        darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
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

      {/* AMBIENT GLOW BACKGROUND (DARK MODE ONLY) */}
      {darkMode && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-1/3 right-1/4 w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        </div>
      )}

      {/* BACKGROUND PATTERN DECORATION */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-30">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(15, 23, 42, 0.05)"
            } 1.5px, transparent 1.5px)`,
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      {/* MAIN CONTAINER WITH GLOW (DARK) & SHADOW (LIGHT) */}
      <div
        className={`relative w-full max-w-4xl rounded-3xl backdrop-blur-xl overflow-hidden transition-all duration-300 z-10 ${
          darkMode
            ? "bg-[#111827]/90 border border-blue-500/30 shadow-[0_0_50px_rgba(59,130,246,0.25)] ring-1 ring-blue-500/20"
            : "bg-white/95 border border-slate-200/80 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.15)]"
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
          
          {/* LEFT SIDE: SECURITY INFORMATION */}
          <div
            className={`lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r transition-colors ${
              darkMode
                ? "bg-slate-900/40 border-slate-800/80 text-slate-300"
                : "bg-slate-50/60 border-slate-200 text-slate-700"
            }`}
          >
            <div>
              {/* Security Header Badge */}
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold mb-6 transition-all ${
                  darkMode
                    ? "bg-blue-500/15 border border-blue-500/30 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                    : "bg-blue-50 border border-blue-200 text-blue-600 shadow-sm"
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-blue-500" />
                <span>{t.secSubtitle}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-3 text-slate-900 dark:text-white">
                {t.secTitle}
              </h2>

              {/* Security Explanations */}
              <div className="space-y-5 mt-6">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 mt-1 ${
                      darkMode
                        ? "bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.15)]"
                        : "bg-blue-50 text-blue-600 border border-blue-100 shadow-sm"
                    }`}
                  >
                    <LockKeyhole className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.secPoint1Title}
                    </h4>
                    <p className="text-xs leading-relaxed opacity-75 mt-0.5">
                      {t.secPoint1Desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 mt-1 ${
                      darkMode
                        ? "bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.15)]"
                        : "bg-blue-50 text-blue-600 border border-blue-100 shadow-sm"
                    }`}
                  >
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.secPoint2Title}
                    </h4>
                    <p className="text-xs leading-relaxed opacity-75 mt-0.5">
                      {t.secPoint2Desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 mt-1 ${
                      darkMode
                        ? "bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.15)]"
                        : "bg-blue-50 text-blue-600 border border-blue-100 shadow-sm"
                    }`}
                  >
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.secPoint3Title}
                    </h4>
                    <p className="text-xs leading-relaxed opacity-75 mt-0.5">
                      {t.secPoint3Desc}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Status Indicator */}
            <div className="mt-8 pt-4 border-t border-slate-700/20 flex items-center justify-between text-xs">
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-semibold ${
                  isOnline
                    ? darkMode
                      ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
                      : "text-emerald-700 bg-emerald-50 border border-emerald-200"
                    : darkMode
                      ? "text-amber-400 bg-amber-500/10 border border-amber-500/20"
                      : "text-amber-700 bg-amber-50 border border-amber-200"
                }`}
              >
                {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                <span>{isOnline ? t.onlineStatus : t.offlineStatus}</span>
              </div>
              <span className="opacity-50 text-[11px]">v1.1 Protected</span>
            </div>
          </div>

          {/* RIGHT SIDE: LOCK PIN FORM */}
          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between relative">
            
            {/* Top Bar Controls */}
            <div className="flex items-center justify-end gap-3 mb-6">
              <div className="relative flex items-center">
                <Globe className="absolute left-3 w-4 h-4 text-blue-500 pointer-events-none" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className={`pl-9 pr-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl border outline-none transition-all cursor-pointer ${
                    darkMode
                      ? "bg-[#1F2937] border-slate-700 text-white hover:bg-[#374151] shadow-inner"
                      : "bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200 shadow-sm"
                  }`}
                >
                  <option value="so">SO</option>
                  <option value="en">EN</option>
                  <option value="am">AM</option>
                </select>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className={`p-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                  darkMode
                    ? "bg-[#1F2937] border-slate-700 text-amber-400 hover:bg-[#374151] shadow-[0_0_10px_rgba(251,191,36,0.15)]"
                    : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200 shadow-sm"
                }`}
                title="Toggle Theme"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>

            {/* Lock Form Content */}
            <div className="my-auto text-center max-w-sm mx-auto w-full">
              <div
                className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 transition-all ${
                  darkMode
                    ? "bg-blue-500/10 text-blue-400 border border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                    : "bg-blue-50 text-blue-600 border border-blue-200 shadow-md"
                }`}
              >
                <Lock className="w-7 h-7" />
              </div>

              <h3 className="text-2xl font-black mb-1">{t.title}</h3>
              <p
                className={`text-xs sm:text-sm mb-6 leading-relaxed ${
                  darkMode ? "text-slate-400" : "text-slate-600"
                }`}
              >
                <span className="font-semibold text-blue-500">
                  {user?.email || "User"}
                </span>
                , {t.desc}
              </p>

              <form onSubmit={handleUnlock} className="space-y-4">
                <div className="relative">
                  <ShieldCheck className="absolute left-4 top-3.5 w-5 h-5 opacity-40" />
                  <input
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value.replace(/\D/g, ""));
                      setError(false);
                    }}
                    placeholder={t.placeholder}
                    className={`w-full border rounded-2xl pl-11 pr-4 py-3 text-center text-2xl tracking-[0.3em] font-bold focus:outline-none focus:border-blue-500 transition-all ${
                      error
                        ? "border-red-500/80 bg-red-500/10 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                        : darkMode
                        ? "bg-[#1F2937] border-slate-700 text-white focus:shadow-[0_0_20px_rgba(59,130,246,0.25)]"
                        : "bg-slate-50 border-slate-200 text-slate-900 shadow-inner focus:shadow-md"
                    }`}
                    autoFocus
                  />
                </div>

                {error && (
                  <p className="text-red-400 text-xs font-medium">
                    {t.errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className={`w-full text-white font-bold py-3.5 px-4 rounded-2xl transition duration-200 cursor-pointer text-sm ${
                    darkMode
                      ? "bg-blue-600 hover:bg-blue-500 shadow-[0_0_25px_rgba(37,99,235,0.4)]"
                      : "bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/30"
                  }`}
                >
                  {t.unlockBtn}
                </button>
              </form>

              {/* Action Links */}
              <div className="mt-6 pt-4 border-t border-slate-700/30 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={handleForgotPin}
                  className="text-blue-500 hover:text-blue-400 font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{t.forgotPin}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-slate-400 hover:text-red-400 font-medium flex items-center gap-1.5 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.signOut}</span>
                </button>
              </div>
            </div>

            <div />
          </div>

        </div>
      </div>
    </div>
  );
}