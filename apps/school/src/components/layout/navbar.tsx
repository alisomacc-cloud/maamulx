
import React, { useEffect, useState } from "react";
import {
  Globe,
  Bell,
  Sun,
  Moon,
  Clock,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";

/* =========================================================
   TRANSLATIONS
========================================================= */

const navbarTranslations: Record<
  string,
  Record<string, string>
> = {
  so: {
    dashboard: "Dashboard",
    students: "Ardayda",
    teachers: "Macallimiinta",
    classes: "Fasalada",
    courses: "Maaddooyinka",
    attendance: "Xaadirka",
    exams: "Imtixaannada",
    examResults: "Natiijooyinka Imtixaanka",
    admissions: "Diiwaangelinta",
    fees: "Biilasha & Lacagaha",
    expenses: "Kharashaadka",
    financialReports: "Warbixinnada Maaliyadda",
    calendar: "Jadwalka Guud",
    events: "Dhacdooyinka",
    schedule: "Jadwalka Casharrada",
    branches: "Laamaha",
    parents: "Waalidiinta",
    notifications: "Ogeysiisyada",
    staffs: "Shaqaalaha",
    settings: "Dejinta",
    subscription: "Rukunka",
    support: "Taageerada",
    reports: "Warbixinnada",
    auditLogs: "Diiwaanka Hawlaha",
    rolesPermissions: "Doorarka & Ogolaanshaha",
    aiInsight: "Falanqaynta AI",
    teacherDashboard: "Dashboard-ka Macallinka",
    teacherExams: "Imtixaannada Macallinka",
    cashierDashboard: "Dashboard-ka Xisaabiyaha",

    welcome: "Ku soo dhowow",
    goodMorning: "Subax wanaagsan",
    goodNoon: "Duhur wanaagsan",
    goodAfternoon: "Galab wanaagsan",
    goodEvening: "Fiid wanaagsan",
    goodNight: "Habeen wanaagsan",

    admin: "Isticmaale",
    role: "Isticmaalaha Nidaamka",
  },

  en: {
    dashboard: "Dashboard",
    students: "Students",
    teachers: "Teachers",
    classes: "Classes",
    courses: "Subjects",
    attendance: "Attendance",
    exams: "Examinations",
    examResults: "Exam Results",
    admissions: "Admissions",
    fees: "Fees & Payments",
    expenses: "Expenses",
    financialReports: "Financial Reports",
    calendar: "Calendar",
    events: "Events",
    schedule: "Timetable",
    branches: "Branches",
    parents: "Parents",
    notifications: "Notifications",
    staffs: "Staff",
    settings: "Settings",
    subscription: "Subscription",
    support: "Support Center",
    reports: "Reports",
    auditLogs: "Audit Logs",
    rolesPermissions: "Roles & Permissions",
    aiInsight: "AI Insights",
    teacherDashboard: "Teacher Dashboard",
    teacherExams: "Teacher Exams",
    cashierDashboard: "Cashier Dashboard",

    welcome: "Welcome",
    goodMorning: "Good morning",
    goodNoon: "Good noon",
    goodAfternoon: "Good afternoon",
    goodEvening: "Good evening",
    goodNight: "Good night",

    admin: "User",
    role: "School System User",
  },

  am: {
    dashboard: "ዳሽቦርድ",
    students: "ተማሪዎች",
    teachers: "መምህራን",
    classes: "ክፍሎች",
    courses: "ትምህርቶች",
    attendance: "ክትትል",
    exams: "ፈተናዎች",
    examResults: "የፈተና ውጤቶች",
    admissions: "ምዝገባ",
    fees: "ክፍያዎች",
    expenses: "ወጪዎች",
    financialReports: "የፋይናንስ ሪፖርቶች",
    calendar: "የቀን መቁጠሪያ",
    events: "ዝግጅቶች",
    schedule: "የትምህርት መርሐግብር",
    branches: "ቅርንጫፎች",
    parents: "ወላጆች",
    notifications: "ማሳወቂያዎች",
    staffs: "ሰራተኞች",
    settings: "ቅንብሮች",
    subscription: "ሰብስክሪፕሽን",
    support: "የድጋፍ ማዕከል",
    reports: "ሪፖርቶች",
    auditLogs: "የእንቅስቃሴ መዝገብ",
    rolesPermissions: "ሚናዎች እና ፈቃዶች",
    aiInsight: "AI ትንተና",
    teacherDashboard: "የመምህር ዳሽቦርድ",
    teacherExams: "የመምህር ፈተናዎች",
    cashierDashboard: "የገንዘብ ሰብሳቢ ዳሽቦርድ",

    welcome: "እንኳን ደህና መጡ",
    goodMorning: "እንደምን አደሩ",
    goodNoon: "መልካም ቀትር",
    goodAfternoon: "መልካም ከሰዓት",
    goodEvening: "መልካም ምሽት",
    goodNight: "መልካም ሌሊት",

    admin: "ተጠቃሚ",
    role: "የትምህርት ቤት ተጠቃሚ",
  },
};

/* =========================================================
   ROUTE TITLE MAP
========================================================= */

const routeTitleMap: Record<string, string> = {
  "/": "dashboard",
  "/dashboard": "dashboard",

  "/students": "students",
  "/teachers": "teachers",
  "/staffs": "staffs",
  "/parents": "parents",
  "/admissions": "admissions",

  "/classes": "classes",
  "/courses": "courses",
  "/attendance": "attendance",
  "/exams": "exams",
  "/exam-results": "examResults",

  "/fees": "fees",
  "/expenses": "expenses",
  "/financial-reports": "financialReports",

  "/calendar": "calendar",
  "/events": "events",
  "/schedule": "schedule",

  "/branches": "branches",
  "/notifications": "notifications",

  "/subscription": "subscription",
  "/support": "support",

  "/reports": "reports",
  "/audit-logs": "auditLogs",
  "/roles-permissions": "rolesPermissions",
  "/settings": "settings",

  "/ai-insight": "aiInsight",
  "/ai-insights": "aiInsight",

  "/teacher-dashboard": "teacherDashboard",
  "/teacher-exams": "teacherExams",
  "/cashier-dashboard": "cashierDashboard",
};

/* =========================================================
   ETHIOPIA TIME & GREETING
========================================================= */

const getEthiopiaHour = (): number => {
  const hourString = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Addis_Ababa",
    hour: "2-digit",
    hour12: false,
  }).format(new Date());

  return Number(hourString);
};

const getGreetingKey = (): string => {
  const hour = getEthiopiaHour();

  if (hour >= 5 && hour < 11) return "goodMorning";
  if (hour >= 11 && hour < 12) return "goodNoon";
  if (hour >= 12 && hour < 17) return "goodAfternoon";
  if (hour >= 17 && hour < 21) return "goodEvening";

  return "goodNight";
};

/* =========================================================
   NAVBAR COMPONENT
========================================================= */

export const Navbar: React.FC = () => {
  const {
    darkMode,
    toggleTheme,
    language,
    setLanguage,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const t =
    navbarTranslations[language] || navbarTranslations.so;

  /* USER DATA */

  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState("");
  const [unreadNotifications, setUnreadNotifications] =
    useState(0);

  const [loading, setLoading] = useState(true);

  /* CLOCK */

  const [currentTime, setCurrentTime] = useState(
    () => new Date()
  );

  const [greetingKey, setGreetingKey] = useState(
    getGreetingKey()
  );

  /* =======================================================
     PAGE TITLE
  ======================================================= */

  const currentPath =
    location.pathname.replace(/\/+$/, "") || "/";

  const currentRouteKey =
    routeTitleMap[currentPath] ||
    currentPath.split("/").filter(Boolean).pop() ||
    "dashboard";

  const activePageTitle =
    t[currentRouteKey] ||
    currentRouteKey
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

  /* FIRST NAME */

  const firstName =
    userName.trim().split(/\s+/)[0] || "";

  /* =======================================================
     ETHIOPIA CLOCK FORMAT
  ======================================================= */

  const formattedTime = new Intl.DateTimeFormat(
    "en-US",
    {
      timeZone: "Africa/Addis_Ababa",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }
  ).format(currentTime);

  /* =======================================================
     THEME
  ======================================================= */

  const theme = {
    border: darkMode ? "#334155" : "#E2E8F0",
    text: darkMode ? "#F8FAFC" : "#0F172A",
    muted: darkMode ? "#94A3B8" : "#64748B",
    bgCard: darkMode ? "#1F2937" : "#FFFFFF",
  };

  /* =======================================================
     FETCH USER DATA
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    async function fetchNavbarData() {
      try {
        setLoading(true);

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) return;

        const { data: userData, error: userError } =
          await supabase
            .from("users")
            .select("name, school_branch_id, role_id")
            .eq("id", user.id)
            .maybeSingle();

        if (userError) throw userError;

        if (!mounted) return;

        if (userData) {
          setUserName(userData.name || "");

          /* FETCH ROLE */

          if (userData.role_id) {
            const { data: roleData, error: roleError } =
              await supabase
                .from("roles")
                .select("name")
                .eq("id", userData.role_id)
                .maybeSingle();

            if (roleError) {
              console.error("Role Error:", roleError);
            }

            if (mounted && roleData) {
              setUserRole(roleData.name || "");
            }
          }

          /* FETCH BRANCH */

          if (userData.school_branch_id) {
            const { data: branchData, error: branchError } =
              await supabase
                .from("school_branches")
                .select("branch_name")
                .eq("id", userData.school_branch_id)
                .maybeSingle();

            if (branchError) {
              console.error("Branch Error:", branchError);
            }

            if (mounted && branchData) {
              // Branch name is available if needed elsewhere.
              console.log(
                "Current branch:",
                branchData.branch_name
              );
            }
          }
        }

        /* UNREAD NOTIFICATIONS */

        const { count, error: notificationError } =
          await supabase
            .from("notifications")
            .select("*", {
              count: "exact",
              head: true,
            })
            .eq("user_id", user.id)
            .eq("is_read", false);

        if (notificationError) {
          console.error(
            "Notification Error:",
            notificationError
          );
        }

        if (mounted) {
          setUnreadNotifications(count ?? 0);
        }
      } catch (error) {
        console.error("Navbar Error:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchNavbarData();

    return () => {
      mounted = false;
    };
  }, []);

  /* =======================================================
     LIVE CLOCK - UPDATES EVERY SECOND
  ======================================================= */

  useEffect(() => {
    const updateClock = () => {
      setCurrentTime(new Date());
      setGreetingKey(getGreetingKey());
    };

    updateClock();

    const timer = window.setInterval(updateClock, 1000);

    return () => window.clearInterval(timer);
  }, []);

  /* =======================================================
     UI
  ======================================================= */

  return (
    <header
      className="
        sticky top-0 z-40
        h-[72px] min-h-[72px]
       pl-20 pr-3
sm:pl-16 sm:pr-4
md:px-6
        py-3
        flex items-center justify-between
        gap-2
        backdrop-blur-xl
        border-b
        transition-colors duration-150
      "
      style={{
        background: darkMode
          ? "rgba(17,24,39,.85)"
          : "rgba(255,255,255,.90)",
        borderColor: theme.border,
        color: theme.text,
      }}
    >
      {/* PAGE TITLE & GREETING */}

      <div className="min-w-0 flex-1">
        <h1 className="text-base md:text-xl font-bold truncate">
          {activePageTitle}
        </h1>

        <p
          className="
            text-[10px] sm:text-xs
            mt-0.5
            truncate
            flex items-center gap-1
          "
          style={{ color: theme.muted }}
        >
          <span className="font-medium">
            {t[greetingKey]}
          </span>

          <span className="font-bold text-blue-500">
            {loading
              ? "..."
              : firstName || t.admin}
          </span>
        </p>
      </div>

      {/* NAVBAR TOOLS */}

      <div className="flex items-center gap-1.5 sm:gap-2 md:gap-4 shrink-0">

        {/* LANGUAGE SELECTOR */}

        <div
          className="
            flex items-center gap-1
            px-1.5 sm:px-2.5
            py-2 rounded-xl border
            transition-colors
          "
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
        >
          <Globe
            size={16}
            className="hidden sm:block text-blue-500 shrink-0"
          />

          <select
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value as any)
            }
            className="
              bg-transparent
              text-[10px] sm:text-xs
              font-medium
              outline-none
              cursor-pointer
            "
            style={{ color: theme.text }}
            aria-label="Select language"
          >
            <option
              value="en"
              className={
                darkMode
                  ? "bg-gray-800 text-white"
                  : "bg-white text-black"
              }
            >
              EN
            </option>

            <option
              value="so"
              className={
                darkMode
                  ? "bg-gray-800 text-white"
                  : "bg-white text-black"
              }
            >
              SO
            </option>

            <option
              value="am"
              className={
                darkMode
                  ? "bg-gray-800 text-white"
                  : "bg-white text-black"
              }
            >
              AM
            </option>
          </select>
        </div>

        {/* LIVE ETHIOPIA CLOCK
            Hidden on mobile to save space.
        */}

        <div
          className="
            hidden md:flex
            items-center gap-2
            px-3 py-2
            rounded-xl border
            text-xs font-semibold
            tabular-nums
            whitespace-nowrap
          "
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
            color: theme.text,
          }}
          title="Ethiopia Time"
        >
          <Clock
            size={16}
            className="text-blue-500 shrink-0"
          />

          <span>{formattedTime}</span>

          <span
            className="text-[10px]"
            style={{ color: theme.muted }}
          >
            EAT
          </span>
        </div>

        {/* NOTIFICATIONS */}

        <button
          type="button"
          onClick={() => navigate("/notifications")}
          className="
            relative
            w-9 h-9 md:w-10 md:h-10
            rounded-xl border
            flex items-center justify-center
            hover:opacity-80
            transition
            shrink-0 cursor-pointer
          "
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
          title={t.notifications}
          aria-label={t.notifications}
        >
          <Bell
            size={16}
            className="md:w-[18px] md:h-[18px]"
          />

          {unreadNotifications > 0 && (
            <span
              className="
                absolute -top-1 -right-1
                min-w-4 h-4 px-1
                bg-blue-500 text-white
                text-[10px] rounded-full
                flex items-center justify-center
                font-bold
              "
            >
              {unreadNotifications > 99
                ? "99+"
                : unreadNotifications}
            </span>
          )}
        </button>

        {/* THEME TOGGLE */}

        <button
          type="button"
          onClick={toggleTheme}
          className="
            w-9 h-9 md:w-10 md:h-10
            rounded-xl border
            flex items-center justify-center
            hover:opacity-80
            transition
            shrink-0 cursor-pointer
          "
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
          title={darkMode ? "Light Mode" : "Dark Mode"}
          aria-label={
            darkMode ? "Light Mode" : "Dark Mode"
          }
        >
          {darkMode ? (
            <Sun
              size={16}
              className="md:w-[18px] md:h-[18px]"
              color="#2563EB"
            />
          ) : (
            <Moon
              size={16}
              className="md:w-[18px] md:h-[18px]"
              color="#2563EB"
            />
          )}
        </button>

        {/* USER PROFILE */}

        <div
          className="
            flex items-center gap-2
            border-l
            pl-2 sm:pl-3 md:pl-4
            shrink-0
          "
          style={{ borderColor: theme.border }}
        >
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold">
              {loading
                ? "..."
                : userName || t.admin}
            </p>

            <p
              className="text-[10px]"
              style={{ color: theme.muted }}
            >
              {loading
                ? "..."
                : userRole || t.role}
            </p>
          </div>

          <div
            className="
              w-9 h-9 md:w-10 md:h-10
              rounded-full
              flex items-center justify-center
              text-white font-bold
              text-xs md:text-sm
              shadow-lg
              shrink-0
            "
            style={{
              background:
                "linear-gradient(135deg,#2563EB,#1D4ED8)",
            }}
          >
            {firstName
              ? firstName.charAt(0).toUpperCase()
              : "U"}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
