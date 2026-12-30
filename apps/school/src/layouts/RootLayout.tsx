
import { useState, useEffect, useRef } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  Clock,
  ShieldAlert,
  RefreshCw,
  LogOut,
  CreditCard,
  LockKeyhole,
  CalendarClock,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import {
  Sidebar,
  schoolNavItems,
} from "../components/layout/Sidebar";

import { Navbar } from "../components/layout/navbar";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { LockScreen } from "../components/LockScreen";

/* =========================================================
   NATIVE SOUND EFFECT HELPER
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

/* =========================================================
   THEME COLORS
========================================================= */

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

/* =========================================================
   TRANSLATIONS
========================================================= */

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

    sessionTitle: "Session Expiring Soon",
    finalTitle: "Closing App...",
    sessionDesc:
      "Your active session will lock automatically due to inactivity in:",
    finalDesc:
      "System is signing you out due to inactivity:",
    continueBtn: "Continue Working",
    logoutBtn: "Sign Out",

    graceTitle: "Your subscription is expiring",
    graceDescription:
      "Your school is currently in the subscription grace period. Renew before the grace period ends to avoid service restrictions.",
    daysRemaining: "Days remaining",
    renew: "Renew Subscription",
    graceActive: "Grace Period Active",

    restrictedTitle: "Subscription Expired",
    restrictedDescription:
      "Your subscription grace period has ended. School operations are temporarily restricted until your subscription is renewed or activated.",
    restrictedHint:
      "Your school data is safe. No students, staff, classes, payments or other records have been deleted.",
    subscriptionPage: "Go to Subscription",
    contactSupport: "Contact Support",
    checking: "Verifying subscription...",
    subscriptionError:
      "Subscription could not be verified. Please reconnect to the internet and try again.",
    retry: "Try Again",
    expiresAt: "Expired on",
    inactiveTitle: "Subscription Required",
    inactiveDescription:
      "There is no active subscription associated with this school.",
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

    sessionTitle: "Amniga & Xiritaanka App-ka",
    finalTitle: "Waa la xirayaa...",
    sessionDesc:
      "Nidaamku wuxuu qufulmi doonaa sababtoo ah dhaqdhaqaaq la'aan:",
    finalDesc:
      "Waxaa lagaa saarayaa nidaamka ka dib marka ay idlaato:",
    continueBtn: "Sii Wad Isticmaalka",
    logoutBtn: "Ka Bax",

    graceTitle: "Rukunkaagu wuu dhacayaa",
    graceDescription:
      "Dugsigaagu wuxuu ku jiraa muddada 7-da maalmood ee Mudo-kordhinta. Fadlan cusboonaysii Rukunka ka hor inta muddadu dhammaan.",
    daysRemaining: "Maalmo ayaa kuu haray",
    renew: "Cusboonaysii Rukunkaaaga",
    graceActive: "Mudo-kordhinta ayaa shaqaynaysa",

    restrictedTitle: "Rukunkaagu wuu dhacay",
    restrictedDescription:
      "Muddadii Mudo-kordhintii way dhammaatay. Hawlaha dugsiga si ku-meel-gaar ah ayaa loo xannibay ilaa Rukunka la cusboonaysiiyo ama la hawlgeliyo.",
    restrictedHint:
      "Xogta dugsigaagu waa ammaan. Arday, shaqaale, fasallo, lacag-bixinno iyo diiwaanno kale lama tirtirin.",
    subscriptionPage: "Tag Subscription",
    contactSupport: "La xiriir Support",
    checking: "Waxaa la hubinayaa Rukunka...",
    subscriptionError:
      "Rukunka lama xaqiijin karin. Internet-ka ku xir kadibna isku day mar kale.",
    retry: "Mar kale isku day",
    expiresAt: "Wuxuu dhacay",
    inactiveTitle: "Rukunka ayaa loo baahan yahay",
    inactiveDescription:
      "Dugsigan lama xiriirin Rukunka shaqaynaya.",
  },

  am: {
    welcome: "ወደ ማሙልኤክስ ትምህርት ቤት እንኳን በደህና መጡ",
    search: "ተማሪ ወይም መምህር ፈልግ...",
    admin: "የትምህርት ቤት አስተዳዳሪ",
    role: "School Administrator",
    logout: "ውጣ",
    online: "ኢንተርኔት አለ",
    offline: "ኢንተርኔት የለም",
    offlineMessage:
      "ኢንተርኔት ሲመለስ ለውጦቹ ይመሳሰላሉ",

    sessionTitle: "ክፍለ-ጊዜው ሊጠናቀቅ ነው",
    finalTitle: "መተግበሪያው እየተዘጋ ነው...",
    sessionDesc:
      "በስራ ባለመኖር ምክንያት መተግበሪያው በራስ-ሰር ይቆለፋል፡",
    finalDesc:
      "ስራ ባለመኖሩ ምክንያት እየወጡ ነው፡",
    continueBtn: "ስራውን ቀጥል",
    logoutBtn: "ውጣ",

    graceTitle: "የእርስዎ Subscription ጊዜ እያበቃ ነው",
    graceDescription:
      "ትምህርት ቤትዎ በ7 ቀናት የGrace Period ውስጥ ነው። እባክዎ ጊዜው ከማለቁ በፊት ያድሱ።",
    daysRemaining: "የቀሩ ቀናት",
    renew: "Subscription ያድሱ",
    graceActive: "Grace Period ንቁ ነው",

    restrictedTitle: "Subscription ጊዜው አልቋል",
    restrictedDescription:
      "የGrace Period ጊዜ አልቋል። Subscription እስኪታደስ ድረስ የትምህርት ቤቱ ስራዎች በጊዜያዊነት ተገድበዋል።",
    restrictedHint:
      "የትምህርት ቤትዎ መረጃ ደህንነቱ የተጠበቀ ነው። ምንም መረጃ አልተሰረዘም።",
    subscriptionPage: "ወደ Subscription ይሂዱ",
    contactSupport: "Support ያነጋግሩ",
    checking: "Subscription በማረጋገጥ ላይ...",
    subscriptionError:
      "Subscription ማረጋገጥ አልተቻለም። እባክዎ ኢንተርኔት ያገናኙ።",
    retry: "እንደገና ይሞክሩ",
    expiresAt: "ያበቃበት ቀን",
    inactiveTitle: "Subscription ያስፈልጋል",
    inactiveDescription:
      "ከዚህ ትምህርት ቤት ጋር የተገናኘ ንቁ Subscription የለም።",
  },
};

/* =========================================================
   ROOT LAYOUT
========================================================= */

interface RootLayoutProps {
  onLogout: () => void | Promise<void>;
}

export default function RootLayout({ onLogout }: RootLayoutProps) {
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
    profile,
    isLocked,

    subscriptionStatus,
    subscriptionLoading,
    subscriptionError,
    subscriptionDetails,
    refreshSubscriptionStatus,
  } = useAuthStore();

  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [gateClosing] = useState(false);

  const theme = darkMode ? colors.dark : colors.light;

  const t =
    translations[language as "en" | "so" | "am"] ||
    translations.en;

  /* =====================================================
     SUPER ADMIN CHECK
  ===================================================== */

  const isSuperAdmin =
    profile?.is_super_admin === true ||
    String(profile?.roles?.name || "")
      .trim()
      .toLowerCase() === "super_admin";

  /* =====================================================
     ALLOWED ROUTES DURING RESTRICTION
  ===================================================== */

  const isSubscriptionRoute =
    location.pathname === "/subscription" ||
    location.pathname.startsWith("/subscription/");

  const isSupportRoute =
    location.pathname === "/support" ||
    location.pathname.startsWith("/support/");

  const isAllowedRestrictedRoute = [
  "/subscription",
  "/support",
].includes(location.pathname);

  /* =====================================================
     SUBSCRIPTION ACCESS GATE
  ===================================================== */

  const isSubscriptionRestricted =
    !isSuperAdmin &&
    isOnline &&
    !subscriptionLoading &&
    !isAllowedRestrictedRoute &&
    (
      subscriptionStatus === "restricted" ||
      subscriptionStatus === "inactive"
    );

  /* =====================================================
     INITIALIZE AUTH STORE
  ===================================================== */

  useEffect(() => {
    void initialize();
  }, [initialize]);

  /* =====================================================
     SUBSCRIPTION STATUS REFRESH
  ===================================================== */

  useEffect(() => {
    if (
      profile?.business_id &&
      isOnline &&
      !isSuperAdmin
    ) {
      void refreshSubscriptionStatus();
    }
  }, [
    profile?.business_id,
    isOnline,
    isSuperAdmin,
    refreshSubscriptionStatus,
  ]);

  /* =====================================================
     GRACE PERIOD / SUBSCRIPTION DATE FORMAT
  ===================================================== */

  const formatSubscriptionDate = (date?: string | null) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return new Intl.DateTimeFormat(
      language === "so" ? "en-GB" : language === "am" ? "en-GB" : "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    ).format(parsed);
  };

  /* =====================================================
     SOUND EFFECT FOR LAST 60 SECONDS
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
     MUST CHANGE PASSWORD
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
    await onLogout();
  };

  /* =====================================================
     USER DISPLAY
  ===================================================== */

  const userDisplayName = profile?.name || t.admin;
  const userDisplayRole = profile?.roles?.name || t.role;

  /* =====================================================
     GATE CLOSING ANIMATION
  ===================================================== */

  return (
   <div
  className="
    relative
    w-full max-w-full
    h-dvh min-h-dvh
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
      {gateClosing && (
        <div className="fixed inset-0 z-[9999999] overflow-hidden pointer-events-auto">
          <div className="absolute inset-y-0 left-0 w-1/2 bg-[#0B1120]" />
          <div className="absolute inset-y-0 right-0 w-1/2 bg-[#0B1120]" />
        </div>
      )}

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
        onLogout={handleLogout}
        userProfile={{
          name: userDisplayName,
          role: userDisplayRole,
        }}
      />

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <div
        className="
  flex-1 min-w-0 min-h-0
  flex flex-col
  overflow-hidden
"
      >
        <Navbar
          {...({
            darkMode,
            toggleTheme,
            language,
            setLanguage,
            t,
            theme,
            userProfile: {
              name: userDisplayName,
              role: userDisplayRole,
            },
          } as any)}
        />

        {/* =================================================
            OFFLINE STATUS BAR
        ================================================= */}

        {!isOnline && (
          <div
            className="
              w-full px-4 py-2 text-xs font-medium
              flex items-center justify-center gap-2
              bg-amber-500/10 text-amber-400
              border-b border-amber-500/20
            "
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>{t.offline}</span>
            <span className="opacity-70">—</span>
            <span className="opacity-80">{t.offlineMessage}</span>
          </div>
        )}


     
{/* =================================================
    RESPONSIVE GRACE PERIOD WARNING
================================================= */}

{!isSuperAdmin &&
  isOnline &&
  subscriptionStatus === "grace_period" &&
  !isAllowedRestrictedRoute && (
    <div className="
      relative z-20 isolate
      w-full max-w-full shrink-0
      px-2 sm:px-4
      pt-2 sm:pt-3
      pb-2
    ">
      <div
        className={`
          relative isolate
          w-full min-w-0
          rounded-xl sm:rounded-2xl
          border
          p-3 sm:p-4
          flex flex-col
          sm:flex-row
          sm:items-center
          sm:justify-between
          gap-3 sm:gap-4
          ${
            darkMode
              ? "bg-[#211B12] border-amber-500/30"
              : "bg-[#FFF7E8] border-amber-200"
          }
        `}
      >
        {/* Background decoration */}
        <div
          className="
            absolute inset-0
            rounded-xl sm:rounded-2xl
            pointer-events-none
            opacity-[0.035]
          "
          style={{
            background:
              "radial-gradient(circle at 90% 50%, #F59E0B 0%, transparent 55%)",
          }}
        />

        {/* Warning information */}
        <div className="
          relative z-10
          flex items-start
          gap-2.5 sm:gap-3
          min-w-0 w-full
        ">
          <div className="
            w-9 h-9 sm:w-11 sm:h-11
            shrink-0 rounded-xl
            bg-amber-500/15
            text-amber-500
            flex items-center justify-center
          ">
            <CalendarClock className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="
              flex flex-wrap
              items-center
              gap-1.5 sm:gap-2
            ">
              <h3 className="
                font-bold
                text-xs sm:text-sm
                leading-5
                text-amber-500
                break-words
              ">
                {t.graceTitle}
              </h3>

              <span className="
                text-[9px] sm:text-[10px]
                font-bold uppercase
                px-2 py-1
                rounded-full
                bg-amber-500/15
                text-amber-500
                whitespace-nowrap
              ">
                {t.graceActive}
              </span>
            </div>

            <p className={`
              text-[11px] sm:text-xs
              mt-1 leading-relaxed
              break-words
              ${
                darkMode
                  ? "text-slate-300"
                  : "text-slate-600"
              }
            `}>
              {t.graceDescription}
            </p>

            <p className="
              text-[11px] sm:text-xs
              mt-2
              text-amber-600
              dark:text-amber-400
              font-semibold
            ">
              {t.daysRemaining}:{" "}
              {subscriptionDetails?.days_remaining ?? 0}
            </p>
          </div>
        </div>

        {/* Responsive renewal button */}
        <button
          type="button"
          onClick={() => navigate("/subscription")}
          className="
            relative z-10
            w-full sm:w-auto
            shrink-0
            min-h-[42px]
            inline-flex items-center
            justify-center gap-2
            rounded-xl
            px-4 py-2.5
            text-xs font-bold text-white
            bg-blue-600 hover:bg-blue-500
            shadow-md shadow-blue-500/15
            transition active:scale-[0.98]
          "
        >
          <CreditCard className="w-4 h-4 shrink-0" />
          <span>{t.renew}</span>
        </button>
      </div>
    </div>
  )}

        {/* =================================================
            SUBSCRIPTION ERROR / VERIFICATION NOTICE
        ================================================= */}

        {!isSuperAdmin &&
          isOnline &&
          subscriptionError &&
          !subscriptionStatus &&
          !isAllowedRestrictedRoute && (
            <div className="mx-4 mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{t.subscriptionError}</span>
              </div>

              <button
                type="button"
                onClick={() => void refreshSubscriptionStatus()}
                className="shrink-0 text-xs font-bold text-blue-500 hover:text-blue-400"
              >
                {t.retry}
              </button>
            </div>
          )}

        {/* =================================================
            PAGE ROUTE OUTLET
        ================================================= */}

      <main
        className="
          relative z-0 isolate
          flex-1 min-h-0 min-w-0
          overflow-y-auto overflow-x-hidden
          overscroll-y-contain
          p-4 sm:p-6
        "
        style={{
          backgroundColor: theme.bg,
          WebkitOverflowScrolling: "touch",
        }}
      >
          {/* SUBSCRIPTION RESTRICTED SCREEN */}

          {isSubscriptionRestricted ? (
            <div className="min-h-full flex items-center justify-center py-8">
              <div
                className={`
                  w-full max-w-2xl
                  rounded-3xl border
                  p-6 sm:p-10
                  text-center
                  shadow-2xl
                  ${
                    darkMode
                      ? "bg-[#111827] border-slate-700 shadow-black/20"
                      : "bg-white border-slate-200 shadow-slate-200/60"
                  }
                `}
              >
                <div className="
                  relative w-20 h-20 mx-auto mb-6
                  rounded-3xl
                  bg-red-500/10
                  border border-red-500/20
                  flex items-center justify-center
                ">
                  <div className="absolute inset-0 rounded-3xl bg-red-500/10 blur-xl" />

                  <LockKeyhole className="relative w-9 h-9 text-red-500" />
                </div>

                <div className="
                  inline-flex items-center gap-2
                  px-3 py-1.5 rounded-full
                  text-[10px] font-black uppercase tracking-wider
                  bg-red-500/10 text-red-500
                  border border-red-500/20
                  mb-4
                ">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  Restricted Mode
                </div>

                <h1 className={`
                  text-2xl sm:text-3xl font-black tracking-tight mb-3
                  ${darkMode ? "text-white" : "text-slate-900"}
                `}>
                  {subscriptionStatus === "inactive"
                    ? t.inactiveTitle
                    : t.restrictedTitle}
                </h1>

                <p className={`
                  text-sm leading-7 max-w-lg mx-auto
                  ${darkMode ? "text-slate-400" : "text-slate-600"}
                `}>
                  {subscriptionStatus === "inactive"
                    ? t.inactiveDescription
                    : t.restrictedDescription}
                </p>

                <div className={`
                  mt-6 rounded-2xl border p-4
                  flex items-start gap-3 text-left
                  ${
                    darkMode
                      ? "bg-emerald-500/5 border-emerald-500/20"
                      : "bg-emerald-50 border-emerald-200"
                  }
                `}>
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500 mt-0.5" />

                  <p className={`
                    text-xs leading-6
                    ${darkMode ? "text-emerald-300" : "text-emerald-800"}
                  `}>
                    {t.restrictedHint}
                  </p>
                </div>

                {subscriptionDetails?.expires_at && (
                  <div className={`
                    mt-5 text-xs
                    ${darkMode ? "text-slate-500" : "text-slate-500"}
                  `}>
                    {t.expiresAt}:{" "}
                    <strong>
                      {formatSubscriptionDate(
                        subscriptionDetails.expires_at
                      )}
                    </strong>
                  </div>
                )}

                <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate("/subscription")}
                    className="
                      inline-flex items-center justify-center gap-2
                      px-6 py-3.5 rounded-xl
                      bg-blue-600 hover:bg-blue-500
                      text-white text-sm font-bold
                      shadow-lg shadow-blue-500/20
                      transition active:scale-95
                    "
                  >
                    <CreditCard className="w-4 h-4" />
                    {t.subscriptionPage}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/support")}
                    className={`
                      inline-flex items-center justify-center gap-2
                      px-6 py-3.5 rounded-xl border
                      text-sm font-semibold transition
                      ${
                        darkMode
                          ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                          : "border-slate-300 text-slate-700 hover:bg-slate-100"
                      }
                    `}
                  >
                    {t.contactSupport}
                  </button>
                </div>

                <p className="mt-7 text-[10px] text-slate-500">
                  MaamulX School Management System
                </p>
              </div>
            </div>
          ) : subscriptionLoading &&
            !subscriptionStatus &&
            isOnline &&
            profile?.business_id &&
            !isSuperAdmin &&
            !isAllowedRestrictedRoute ? (
            /* SUBSCRIPTION VERIFICATION LOADING */

            <div className="min-h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
                </div>

                <p className="text-sm font-semibold text-slate-500">
                  {t.checking}
                </p>
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>

      {/* =================================================
          SESSION EXPIRY MODAL
      ================================================= */}

      {isSessionWarning && (
        <div
          className={`
            fixed inset-0 z-[999999]
            flex items-center justify-center
            p-4 backdrop-blur-md
            ${isFinalWarning ? "bg-black/80" : "bg-black/70"}
          `}
        >
          {isFinalWarning ? (
            <div className="
              w-full max-w-md rounded-3xl
              border p-6 sm:p-8 text-center
              shadow-2xl relative overflow-hidden
              bg-[#18080A] border-red-500/50
              text-white shadow-[0_0_80px_rgba(239,68,68,0.3)]
              animate-pulse
            ">
              <div className="absolute -top-12 -left-12 w-36 h-36 rounded-full blur-3xl pointer-events-none bg-red-500/30" />

              <div className="relative z-10">
                <div className="
                  w-16 h-16 mx-auto rounded-2xl
                  flex items-center justify-center
                  mb-4 bg-red-500/20 text-red-500
                  border border-red-500/40 animate-bounce
                ">
                  <Clock className="w-8 h-8" />
                </div>

                <h3 className="text-xl font-black tracking-tight mb-2 text-red-400">
                  {t.finalTitle}
                </h3>

                <p className="text-xs sm:text-sm leading-relaxed mb-4 text-red-300">
                  {t.finalDesc}
                </p>

                <div className="my-6 flex flex-col items-center justify-center">
                  <div className="
                    w-28 h-28 rounded-full
                    bg-red-500/20 border-2 border-red-500/60
                    flex items-center justify-center
                    text-red-500 font-mono text-5xl font-black
                    shadow-[0_0_30px_rgba(239,68,68,0.4)]
                    animate-pulse
                  ">
                    {secondsRemaining}
                  </div>

                  <span className="text-xs font-bold uppercase tracking-widest text-red-400 mt-3 animate-pulse">
                    {secondsRemaining === 1
                      ? "1 second remaining"
                      : "seconds remaining"}
                  </span>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={extendSession}
                    className="
                      w-full sm:flex-1 text-white font-bold
                      py-3 px-4 rounded-xl flex items-center
                      justify-center gap-2 text-sm shadow-lg
                      active:scale-95 bg-red-600 hover:bg-red-500
                      shadow-red-500/30
                    "
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{t.continueBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="
                      w-full sm:w-auto px-5 py-3 rounded-xl
                      border text-sm font-semibold
                      flex items-center justify-center gap-2
                      active:scale-95 border-red-500/40
                      text-red-300 hover:bg-red-950/50
                    "
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.logoutBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className={`
              w-full max-w-md rounded-3xl border
              p-6 sm:p-8 text-center shadow-2xl
              relative overflow-hidden
              ${
                darkMode
                  ? "bg-[#111827] border-amber-500/30 text-white shadow-[0_0_50px_rgba(245,158,11,0.15)]"
                  : "bg-white border-slate-200 text-slate-900"
              }
            `}>
              <div className={`
                absolute -top-12 -left-12
                w-36 h-36 rounded-full blur-3xl
                pointer-events-none
                ${darkMode ? "bg-amber-500/20" : "bg-amber-500/10"}
              `} />

              <div className="relative z-10">
                <div className={`
                  w-16 h-16 mx-auto rounded-2xl
                  flex items-center justify-center mb-4
                  ${
                    darkMode
                      ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      : "bg-amber-50 text-amber-600 border border-amber-200"
                  }
                `}>
                  <ShieldAlert className="w-8 h-8" />
                </div>

                <h3 className="text-xl font-black tracking-tight mb-2">
                  {t.sessionTitle}
                </h3>

                <p className={`
                  text-xs sm:text-sm leading-relaxed mb-4
                  ${darkMode ? "text-slate-400" : "text-slate-600"}
                `}>
                  {t.sessionDesc}
                </p>

                <div className="my-5 flex items-center justify-center">
                  <div className={`
                    inline-flex items-center justify-center
                    px-6 py-3 rounded-2xl
                    font-mono text-3xl font-black tracking-widest
                    ${
                      darkMode
                        ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                        : "bg-amber-100 text-amber-800 border border-amber-300"
                    }
                  `}>
                    {formatWarningTime(secondsRemaining)}
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={extendSession}
                    className="
                      w-full sm:flex-1 text-white font-bold
                      py-3 px-4 rounded-xl flex items-center
                      justify-center gap-2 text-sm shadow-lg
                      active:scale-95 bg-blue-600 hover:bg-blue-500
                      shadow-blue-500/25
                    "
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{t.continueBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`
                      w-full sm:w-auto px-5 py-3 rounded-xl
                      border text-sm font-semibold
                      flex items-center justify-center gap-2
                      active:scale-95
                      ${
                        darkMode
                          ? "border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                          : "border-slate-300 text-slate-700 hover:bg-slate-100"
                      }
                    `}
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
