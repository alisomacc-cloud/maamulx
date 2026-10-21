import React, { useEffect, useState } from "react";
import { Globe, Search, Bell, Sun, Moon } from "lucide-react";
import { supabase } from "../../../../../packages/Auth/src/supabase";

const navbarTranslations = {
  so: {
    dashboard: "Golaha Hagida",
    users: "Isticmaalayaasha",
    admins: "Maamulayaasha",
    notifications: "Ogeysiisyada",
    settings: "Dejinta",
    welcome: "Ku soo dhowaw",
    search: "Raadi wax kasta...",
    admin: "Maamule",
    role: "Maamulaha Platform-ka"
  },
  en: {
    dashboard: "Dashboard",
    users: "Platform Users",
    admins: "Platform Admins",
    notifications: "Notifications",
    settings: "Settings",
    welcome: "Welcome back to",
    search: "Search anything...",
    admin: "Manager",
    role: "Platform Administrator"
  },
  am: {
    dashboard: "ዳሽቦርድ",
    users: "ተጠቃሚዎች",
    admins: "አስተዳዳሪዎች",
    notifications: "ማሳወቂያዎች",
    settings: "ቅንብሮች",
    welcome: "እንኳን ደህና መጡ ወደ",
    search: "ፈልግ...",
    admin: "አስተዳዳሪ",
    role: "የፕላትፎርም አስተዳዳሪ"
  }
};

interface NavbarProps {
  darkMode: boolean;
  toggleTheme: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  toggleTheme,
  language = "en",
  setLanguage,
  currentPath = "dashboard",
  onNavigate
}) => {
  const t = navbarTranslations[language as keyof typeof navbarTranslations] || navbarTranslations.en;

  const [businessName, setBusinessName] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const theme = {
    border: darkMode ? "#334155" : "#E2E8F0",
    text: darkMode ? "#F8FAFC" : "#0F172A",
    muted: darkMode ? "#94A3B8" : "#64748B",
    bgCard: darkMode ? "#1F2937" : "#FFFFFF"
  };

  const getPageTitle = () => {
    switch (currentPath) {
      case "users":
      case "platform-users":
        return t.users;
      case "admins":
      case "platform-admins":
        return t.admins;
      case "notifications":
        return t.notifications;
      case "settings":
        return t.settings;
      default:
        return t.dashboard;
    }
  };

  useEffect(() => {
    async function fetchNavbarData() {
      try {
        setLoading(true);
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) return;

        const { data: userData } = await supabase
          .from("users")
          .select("name, business_id, role_id")
          .eq("id", user.id)
          .maybeSingle();

        if (userData) {
          setUserName(userData.name || "");
          if (userData.business_id) {
            const { data: businessData } = await supabase
              .from("businesses")
              .select("name")
              .eq("id", userData.business_id)
              .maybeSingle();
            if (businessData) setBusinessName(businessData.name);
          }
          if (userData.role_id) {
            const { data: roleData } = await supabase
              .from("roles")
              .select("name")
              .eq("id", userData.role_id)
              .maybeSingle();
            if (roleData) setUserRole(roleData.name);
          }
        }

        const { count, error: notifError } = await supabase
          .from("notifications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("is_read", false);

        if (!notifError) {
          setUnreadNotifications(count ?? 0);
        }
      } catch (error) {
        console.error("Navbar Error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchNavbarData();

    const subscription = supabase
      .channel("public:notifications")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications" },
        () => {
          fetchNavbarData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const handleNotificationClick = () => {
    if (onNavigate) {
      onNavigate("notifications");
    }
  };

  return (
    <header
      className="sticky top-0 z-40 h-18 px-3 sm:px-6 py-3 flex items-center justify-between backdrop-blur-xl border-b transition-colors duration-150 shrink-0"
      style={{
        background: darkMode ? "rgba(17,24,39,.85)" : "rgba(255,255,255,.90)",
        borderColor: theme.border,
        color: theme.text
      }}
    >
      {/* Title & Welcome Message (Margin-left added for mobile burger button clearance) */}
      <div className="max-w-[35%] sm:max-w-xs pl-12 lg:pl-0">
        <h1 className="text-sm sm:text-xl font-bold truncate">{getPageTitle()}</h1>
        <p className="text-[10px] sm:text-xs mt-0.5 truncate" style={{ color: theme.muted }}>
          <span className="hidden sm:inline">{t.welcome}{" "}</span>
          <span className="font-semibold text-emerald-500">
            {loading ? "..." : businessName || "MaamulX"}
          </span>
        </p>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-1.5 sm:gap-4">
        
        {/* Language Selector */}
        <div
          className="flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl border transition-colors shrink-0"
          style={{ background: theme.bgCard, borderColor: theme.border }}
        >
          <Globe size={14} className="text-emerald-500 shrink-0" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-transparent text-[11px] sm:text-xs font-medium outline-none cursor-pointer"
            style={{ color: theme.text }}
          >
            <option value="en" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>EN</option>
            <option value="so" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>SO</option>
            <option value="am" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>AM</option>
          </select>
        </div>

        {/* Search Input (Responsive: Icon on mobile, full input on md+) */}
        <div className="relative flex items-center">
          {/* Mobile Search Icon button */}
          <div className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl border shrink-0"
               style={{ background: theme.bgCard, borderColor: theme.border }}>
            <Search size={16} className="text-gray-400" />
          </div>
          {/* Desktop Search Input */}
          <div className="hidden md:block relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t.search}
              className="w-48 lg:w-60 pl-10 pr-3 py-2 rounded-xl outline-none text-xs transition-all focus:w-72 border"
              style={{ background: theme.bgCard, borderColor: theme.border, color: theme.text }}
            />
          </div>
        </div>

        {/* Notifications Button */}
        <button
          onClick={handleNotificationClick}
          className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border transition flex items-center justify-center hover:opacity-80 cursor-pointer shrink-0"
          style={{ background: theme.bgCard, borderColor: theme.border }}
          title={t.notifications}
        >
          <Bell size={16} className={`sm:w-[18px] sm:h-[18px] ${unreadNotifications > 0 ? "text-emerald-500 animate-bounce" : ""}`} />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-orange-500 text-white text-[9px] sm:text-[10px] rounded-full flex items-center justify-center font-bold shadow-md">
              {unreadNotifications > 99 ? "99+" : unreadNotifications}
            </span>
          )}
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border transition flex items-center justify-center hover:opacity-80 shrink-0"
          style={{ background: theme.bgCard, borderColor: theme.border }}
        >
          {darkMode ? <Sun size={16} className="sm:w-[18px] sm:h-[18px]" color="#10B981" /> : <Moon size={16} className="sm:w-[18px] sm:h-[18px]" color="#10B981" />}
        </button>

        {/* User Profile Section (Avatar always visible, text hidden on mobile) */}
        <div className="flex items-center gap-2.5 border-l pl-2 sm:pl-4 shrink-0" style={{ borderColor: theme.border }}>
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold">
              {loading ? "..." : userName || t.admin}
            </p>
            <p className="text-[10px]" style={{ color: theme.muted }}>
              {loading ? "..." : userRole || t.role}
            </p>
          </div>
          <div
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-lg cursor-pointer shrink-0"
            style={{ background: "linear-gradient(135deg,#10B981,#059669)" }}
          >
            {userName ? userName.charAt(0).toUpperCase() : "A"}
          </div>
        </div>

      </div>
    </header>
  );
};

export default Navbar;