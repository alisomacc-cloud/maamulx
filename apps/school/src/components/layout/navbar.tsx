import React, { useEffect, useState } from "react";
import { Globe, Search, Bell, Sun, Moon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase"; 
import { useApp } from "../../contexts/appContext";

const navbarTranslations: Record<string, Record<string, string>> = {
  so: {
    dashboard: "Golaha Hagida",
    students: "Ardayda",
    teachers: "Macallimiinta",
    classes: "Fasalada",
    courses: "Maaddooyinka",
    attendance: "Xaadirka",
    exams: "Imtixaanada",
    teacherExams: "Imtixaannada Macallinka",
    fees: "Biilasha & Lacagaha",
    calendar: "Jadwalka Guud",
    schedule: "Fadhiyada",
    branches: "Laamaha",
    parents: "Waalidiinta",
    notifications: "Ogeysiisyada",
    staffs: "Shaqaalaha",
    settings: "Dejinta",
    welcome: "Ku soo dhowaw",
    search: "Raadi wax kasta...",
    admin: "Isticmaale",
    role: "Maamulaha Dugsiga",
    teacherDashboard: "Golaha Macallinka",
    cashierDashboard: "Golaha Xisaabiyaha"
  },
  en: {
    dashboard: "Dashboard",
    students: "Students",
    teachers: "Teachers",
    classes: "Classes",
    courses: "Courses",
    attendance: "Attendance",
    exams: "Exams",
    teacherExams: "Teacher Exams",
    fees: "Fees & Payments",
    calendar: "Calendar",
    schedule: "Schedule",
    branches: "Branches",
    parents: "Parents",
    notifications: "Notifications",
    staffs: "Staffs",
    settings: "Settings",
    welcome: "Welcome back to",
    search: "Search anything...",
    admin: "User",
    role: "School System User",
    teacherDashboard: "Teacher Dashboard",
    cashierDashboard: "Cashier Dashboard"
  },
  am: {
    dashboard: "ዳሽቦርድ",
    students: "ተማሪዎች",
    teachers: "መምህራን",
    classes: "ክፍሎች",
    courses: "ኮርሶች",
    attendance: "ክትትል (Attendance)",
    exams: "ፈተናዎች",
    teacherExams: "የመምህራን ፈተናዎች",
    fees: "ክፍያዎች",
    calendar: "የቀን መቁጠሪያ",
    schedule: "መርሐግብር",
    branches: "ቅርንጫፎች",
    parents: "ወላዲት",
    notifications: "ማሳወቂያዎች",
    staffs: "ሰራተኞች",
    settings: "ማስተካከያዎች",
    welcome: "እንኳን ደህና መጡ ወደ",
    search: "ፈልግ...",
    admin: "ተጠቃሚ",
    role: "የትምህርት ቤት ተጠቃሚ",
    teacherDashboard: "የመምህር ዳሽቦርድ",
    cashierDashboard: "የገንዘብ ሰብሳቢ ዳሽቦርድ"
  }
};

// Khariidadda dariiqyada oo dhamaystiran (oo ay ku jiraan kan macallinka iyo cashier-ka)
const routeTitleMap: Record<string, string> = {
  "/": "dashboard",
  "/students": "students",
  "/teachers": "teachers",
  "/classes": "classes",
  "/courses": "courses",
  "/attendance": "attendance",
  "/exams": "exams",
  "/teacher-exams": "teacherExams",
  "/fees": "fees",
  "/calendar": "calendar",
  "/schedule": "schedule",
  "/branches": "branches",
  "/parents": "parents",
  "/notifications": "notifications",
  "/staffs": "staffs",
  "/settings": "settings",
  "/teacher-dashboard": "teacherDashboard",
  "/cashier-dashboard": "cashierDashboard",
};

export const Navbar: React.FC = () => {
  const { darkMode, toggleTheme, language, setLanguage } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const t = navbarTranslations[language] || navbarTranslations.so;

const [schoolName, setSchoolName] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Helista furaha cinwaanka iyadoo la hubinayo haddii uu jiro ama la siinayo fallback
  const currentRouteKey = routeTitleMap[location.pathname] || location.pathname.replace("/", "") || "dashboard";
  const activePageTitle = t[currentRouteKey] || t[location.pathname.replace("/", "")] || t.dashboard;

  const theme = {
    border: darkMode ? "#334155" : "#E2E8F0",
    text: darkMode ? "#F8FAFC" : "#0F172A",
    muted: darkMode ? "#94A3B8" : "#64748B",
    bgCard: darkMode ? "#1F2937" : "#FFFFFF"
  };

  useEffect(() => {
    async function fetchNavbarData() {
      try {
        setLoading(true);

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) return;

        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("name, school_branch_id, role_id")
          .eq("id", user.id)
          .maybeSingle();

        if (userError) console.error("User Error:", userError);

        if (userData) {
          setUserName(userData.name);

          if (userData.school_branch_id) {
            const { data: schoolData, error: businessError } = await supabase
              .from("school_branches")
              .select("name")
              .eq("id", userData.school_branch_id)
              .maybeSingle();

            if (businessError) console.error("School Branch Error:", businessError);

            if (schoolData) {
              setSchoolName(schoolData.name);
            }
          }

          if (userData.role_id) {
            const { data: roleData, error: roleError } = await supabase
              .from("roles")
              .select("name")
              .eq("id", userData.role_id)
              .maybeSingle();

            if (roleError) console.error("Role Error:", roleError);

            if (roleData) {
              setUserRole(roleData.name);
            }
          }
        }

        const { count } = await supabase
          .from("notifications")
          .select("*", {
            count: "exact",
            head: true,
          })
          .eq("user_id", user.id)
          .eq("is_read", false);

        setUnreadNotifications(count ?? 0);

      } catch (error) {
        console.error("Navbar Error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchNavbarData();
  }, []);

  return (
    <header
      className="sticky top-0 z-40 h-18 pl-14 pr-4 md:px-6 py-3 flex items-center justify-between backdrop-blur-xl border-b transition-colors duration-150"
      style={{
        background: darkMode ? "rgba(17,24,39,.85)" : "rgba(255,255,255,.90)",
        borderColor: theme.border,
        color: theme.text
      }}
    >
      {/* Dynamic Active Page Title & School Name */}
      <div>
        <h1 className="text-base md:text-xl font-bold truncate max-w-[140px] sm:max-w-none">{activePageTitle}</h1>
        <p className="text-[10px] md:text-xs mt-0.5 truncate max-w-[160px] sm:max-w-none" style={{ color: theme.muted }}>
          {t.welcome}{" "}
          <span className="font-semibold text-blue-500">
            {loading ? "..." : schoolName || "MaamulX"}
          </span>
        </p>
      </div>

      {/* Tools Section */}
      <div className="flex items-center gap-2 md:gap-4">
        
        {/* Language Selector */}
        <div
          className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border transition-colors"
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
        >
          <Globe size={16} className="text-blue-500 shrink-0" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-transparent text-xs font-medium outline-none cursor-pointer"
            style={{ color: theme.text }}
          >
            <option value="en" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>EN</option>
            <option value="so" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>SO</option>
            <option value="am" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>AM</option>
          </select>
        </div>



        {/* Notifications Button (Linked to /notifications page) */}
        <button
          onClick={() => navigate("/notifications")}
          className="relative w-9 h-9 md:w-10 md:h-10 rounded-xl border transition flex items-center justify-center hover:opacity-80 shrink-0 cursor-pointer"
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
          title={t.notifications}
        >
          <Bell size={16} className="md:w-[18px] md:h-[18px]" />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {unreadNotifications}
            </span>
          )}
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 md:w-10 md:h-10 rounded-xl border transition flex items-center justify-center hover:opacity-80 shrink-0 cursor-pointer"
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
        >
          {darkMode ? <Sun size={16} className="md:w-[18px] md:h-[18px]" color="#2563EB" /> : <Moon size={16} className="md:w-[18px] md:h-[18px]" color="#2563EB" />}
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-2.5 border-l pl-3 md:pl-4 shrink-0" style={{ borderColor: theme.border }}>
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold">
              {loading ? "..." : userName || t.admin}
            </p>
            <p className="text-[10px]" style={{ color: theme.muted }}>
              {loading ? "..." : userRole || t.role}
            </p>
          </div>

          <div
            className="w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center text-white font-bold text-xs md:text-sm shadow-lg cursor-pointer hover:scale-105 transition-transform shrink-0"
            style={{
             background: "linear-gradient(135deg,#2563EB,#1D4ED8)",
            }}
          >
            {userName ? userName.charAt(0).toUpperCase() : "U"}
          </div>
        </div>

      </div>
    </header>
  );
};

export default Navbar;