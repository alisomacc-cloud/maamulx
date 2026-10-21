import { useState, useEffect, useRef } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Clock, ShieldAlert, RefreshCw, LogOut } from "lucide-react";

import {
  Sidebar,
  schoolNavItems,
} from "../components/layout/Sidebar";

import { Navbar } from "../components/layout/navbar";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { LockScreen } from "../components/LockScreen";

/* =========================================================
   NATIVE SOUND EFFECT HELPER (WEB AUDIO API)
========================================================= */
let warningAudioContext: AudioContext | null = null;

const playWarningBeep = (pitch = 880, duration = 0.12) => {
  try {
    const AudioContextClass =
      window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!warningAudioContext) {
      warningAudioContext = new AudioContextClass();
    }

    const audioCtx = warningAudioContext;

    if (audioCtx.state === "suspended") {
      void audioCtx.resume().catch(() => undefined);
    }

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(pitch, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      audioCtx.currentTime + duration
    );

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (err) {
    console.warn("Audio Context blocked or not supported:", err);
  }
};

const formatWarningTime = (totalSeconds: number) => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

const colors = {
  dark: {
    bg: "#0B1120",
    surface: "#111827",
    surface2: "#1F2937",
    border: "#334155",
    text: "#F8FAFC",
    muted: "#94A3B8",
  },

  light: {
    bg: "#F8FAFC",
    surface: "#FFFFFF",
    surface2: "#F1F5F9",
    border: "#E2E8F0",
    text: "#0F172A",
    muted: "#64748B",
  },
};

const translations = {
  en: {
    welcome: "Welcome back to MaamulX School",
    search: "Search students, teachers...",
    admin: "School Admin",
    role: "School Administrator",
    logout: "Logout",
    online: "Online",
    offline: "Offline Mode",
    offlineMessage:
      "Changes will sync when you're back online",
    
    // Modal Translations
    sessionTitle: "Session Expiring Soon",
    finalTitle: "Closing App...",
    sessionDesc: "Your active session will lock automatically due to inactivity in:",
    finalDesc: "System is signing you out due to inactivity:",
    continueBtn: "Continue Working",
    logoutBtn: "Sign Out",
  },

  so: {
    welcome: "Ku soo dhowow MaamulX School",
    search: "Raadi arday ama macallin...",
    admin: "Maamulaha Dugsiga",
    role: "School Administrator",
    logout: "Ka bax",
    online: "Internet ayaa jira",
    offline: "Aan Khadka Lahayn (Offline)",
    offlineMessage:
      "Isbeddellada waxaa la sync-gareyn doonaa marka internet-ku soo noqdo",
    
    // Modal Translations
    sessionTitle: "Amniga & Xiritaanka App-ka",
    finalTitle: "Waa la xirayaa...",
    sessionDesc: "Nidaamku wuxuu qufulmi doonaa sababtoo ah dhaqdhaqaaq la'aan:",
    finalDesc: "Waxaa lagaa saarayaa nidaamka ka dib marka ay idlaato:",
    continueBtn: "Sii Wad Isticmaalka",
    logoutBtn: "Ka Bax",
  },

  am: {
    welcome: "ወደ ማሙልኤክስ ትምህርት ቤት እንኳን በደህና መጡ",
    search: "ተማሪ ወይም መምህር ፈልግ...",
    admin: "የትምህርት ቤት አስተዳዳሪ",
    role: "School Administrator",
    logout: "ውጣ",
    online: "ኢንተርኔት አለ",
    offline: "ኢንተርኔት የለም",
    offlineMessage: "ኢንተርኔት ሲመለስ ለውጦቹ ይመሳሰላሉ",
    
    // Modal Translations
    sessionTitle: "ክፍለ-ጊዜው ሊጠናቀቅ ነው",
    finalTitle: "መተግበሪያው እየተዘጋ ነው...",
    sessionDesc: "በስራ ባለመኖር ምክንያት መተግበሪያው በራስ-ሰር ይቆለፋል፡",
    finalDesc: "ስራ ባለመኖሩ ምክንያት እየወጡ ነው፡",
    continueBtn: "ስራውን ቀጥል",
    logoutBtn: "ውጣ",
  },
};

export default function RootLayout() {
  const {
    darkMode,
    toggleTheme,
    language,
    setLanguage,
  } = useApp();

  const {
    initialize,
    isOnline,
    isSessionWarning,
    isFinalWarning,
    secondsRemaining,
    extendSession,
    signOut,
    isLocked,
    profile,
  } = useAuthStore();

  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const theme = darkMode ? colors.dark : colors.light;

  const t =
    translations[
      language as "en" | "so" | "am"
    ] || translations.en;

  /* =====================================================
     INITIALIZE AUTH STORE ON MOUNT
  ===================================================== */
  useEffect(() => {
    initialize();
  }, [initialize]);

  /* =====================================================
     SOUND EFFECT FOR LAST 60 SECONDS
     One beep per displayed countdown number.
  ===================================================== */
  const lastBeepSecondRef = useRef<number | null>(null);

  useEffect(() => {
    if (
      !isSessionWarning ||
      !isFinalWarning ||
      secondsRemaining < 1 ||
      secondsRemaining > 60
    ) {
      lastBeepSecondRef.current = null;
      return;
    }

    if (lastBeepSecondRef.current === secondsRemaining) return;

    lastBeepSecondRef.current = secondsRemaining;

    playWarningBeep(
      secondsRemaining === 1 ? 1200 : 880,
      secondsRemaining === 1 ? 0.18 : 0.12
    );
  }, [isSessionWarning, isFinalWarning, secondsRemaining]);

  /* =====================================================
     HUBINTA MUST_CHANGE_PASSWORD (OFFLINE-SAFE)
  ===================================================== */
  useEffect(() => {
    if (profile?.must_change_password) {
      if (location.pathname !== "/change-password") {
        navigate("/change-password", { replace: true });
      }
    }
  }, [profile, location.pathname, navigate]);

  /* =====================================================
     LOGOUT
  ===================================================== */
  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  // Profile-ka Dynamic-ka ah ee loo gudbinayo Navbar/Sidebar
  const userDisplayName = profile?.name || t.admin;
  const userDisplayRole = profile?.roles?.name || t.role;

  return (
    <div
      className="
        w-screen
        h-screen
        flex
        overflow-hidden
        transition-colors
        duration-300
      "
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
    >
      {/* =================================================
          LOCK SCREEN
      ================================================= */}
      {isLocked && <LockScreen />}

      {/* =================================================
          SIDEBAR
      ================================================= */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        navItems={schoolNavItems}
        darkMode={darkMode}
        theme={theme}
        logoutText={t.logout}
        onLogout={handleLogout}
        userProfile={{
          name: userDisplayName,
          role: userDisplayRole,
        }}
      />

      {/* =================================================
          MAIN CONTENT AREA
      ================================================= */}
      <div
        className="
          flex-1
          flex
          flex-col
          overflow-hidden
        "
      >
        <Navbar
          darkMode={darkMode}
          toggleTheme={toggleTheme}
          language={language}
          setLanguage={setLanguage}
          t={t}
          theme={theme}
          userProfile={{
            name: userDisplayName,
            role: userDisplayRole,
          }}
        />

        {/* =================================================
            OFFLINE STATUS BAR
        ================================================= */}
        {!isOnline && (
          <div
            className="
              w-full
              px-4
              py-2
              text-xs
              font-medium
              flex
              items-center
              justify-center
              gap-2
              bg-amber-500/10
              text-amber-400
              border-b
              border-amber-500/20
            "
          >
            <span
              className="
                w-2
                h-2
                rounded-full
                bg-amber-400
                animate-pulse
              "
            />
            <span>{t.offline}</span>
            <span className="opacity-70">—</span>
            <span className="opacity-80">{t.offlineMessage}</span>
          </div>
        )}

        {/* =================================================
            PAGE ROUTE OUTLET
        ================================================= */}
        <main
          className="
            flex-1
            overflow-auto
            p-6
          "
          style={{
            backgroundColor: theme.bg,
          }}
        >
          <Outlet />
        </main>
      </div>

      {/* =================================================
          SESSION EXPIRY MODAL
      ================================================= */}
      {isSessionWarning && (
        <div
          className={`fixed inset-0 z-[999999] flex items-center justify-center p-4 backdrop-blur-md ${
            isFinalWarning ? "bg-black/80" : "bg-black/70"
          }`}
        >
          {isFinalWarning ? (
            <div className="w-full max-w-md rounded-3xl border p-6 sm:p-8 text-center shadow-2xl relative overflow-hidden bg-[#18080A] border-red-500/50 text-white shadow-[0_0_80px_rgba(239,68,68,0.3)] animate-pulse">
              <div className="absolute -top-12 -left-12 w-36 h-36 rounded-full blur-3xl pointer-events-none bg-red-500/30" />

              <div className="relative z-10">
                <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 bg-red-500/20 text-red-500 border border-red-500/40 animate-bounce">
                  <Clock className="w-8 h-8" />
                </div>

                <h3 className="text-xl font-black tracking-tight mb-2 text-red-400">
                  {t.finalTitle}
                </h3>

                <p className="text-xs sm:text-sm leading-relaxed mb-4 text-red-300">
                  {t.finalDesc}
                </p>

                <div className="my-6 flex flex-col items-center justify-center">
                  <div className="w-28 h-28 rounded-full bg-red-500/20 border-2 border-red-500/60 flex items-center justify-center text-red-500 font-mono text-5xl font-black shadow-[0_0_30px_rgba(239,68,68,0.4)] animate-pulse">
                    {secondsRemaining}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-red-400 mt-3 animate-pulse">
                    {secondsRemaining === 1 ? "1 second remaining" : "seconds remaining"}
                  </span>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={extendSession}
                    className="w-full sm:flex-1 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm shadow-lg active:scale-95 bg-red-600 hover:bg-red-500 shadow-red-500/30"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{t.continueBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 border-red-500/40 text-red-300 hover:bg-red-950/50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.logoutBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className={`w-full max-w-md rounded-3xl border p-6 sm:p-8 text-center shadow-2xl relative overflow-hidden ${
              darkMode
                ? "bg-[#111827] border-amber-500/30 text-white shadow-[0_0_50px_rgba(245,158,11,0.15)]"
                : "bg-white border-slate-200 text-slate-900"
            }`}>
              <div className={`absolute -top-12 -left-12 w-36 h-36 rounded-full blur-3xl pointer-events-none ${
                darkMode ? "bg-amber-500/20" : "bg-amber-500/10"
              }`} />

              <div className="relative z-10">
                <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
                  darkMode
                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    : "bg-amber-50 text-amber-600 border border-amber-200"
                }`}>
                  <ShieldAlert className="w-8 h-8" />
                </div>

                <h3 className="text-xl font-black tracking-tight mb-2">
                  {t.sessionTitle}
                </h3>

                <p className={`text-xs sm:text-sm leading-relaxed mb-4 ${
                  darkMode ? "text-slate-400" : "text-slate-600"
                }`}>
                  {t.sessionDesc}
                </p>

                <div className="my-5 flex items-center justify-center">
                  <div className={`inline-flex items-center justify-center px-6 py-3 rounded-2xl font-mono text-3xl font-black tracking-widest ${
                    darkMode
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      : "bg-amber-100 text-amber-800 border border-amber-300"
                  }`}>
                    {formatWarningTime(secondsRemaining)}
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={extendSession}
                    className="w-full sm:flex-1 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm shadow-lg active:scale-95 bg-blue-600 hover:bg-blue-500 shadow-blue-500/25"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{t.continueBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`w-full sm:w-auto px-5 py-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 ${
                      darkMode
                        ? "border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                        : "border-slate-300 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.logoutBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}