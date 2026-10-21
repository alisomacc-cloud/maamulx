import React, { useEffect, useState } from "react";
import { Globe, Search, Bell, Sun, Moon } from "lucide-react";
import { supabase } from "../../lib/supabase"; // Hubi inay habboon tahay path-ka Supabase Client-kaaga
import { useApp } from "../../contexts/appContext";

// Dictionary-ga Luqadaha ee Navbar-ka si otomaatig ah uu ugu xirnaado Context-ka
const navbarTranslations = {
  so: {
    dashboard: "Golaha Hagida",
    welcome: "Ku soo dhowaw",
    search: "Raadi wax kasta...",
    admin: "Maamule",
    role: "Maamulaha Restaurant-ka"
  },
  en: {
    dashboard: "Dashboard",
    welcome: "Welcome back to",
    search: "Search anything...",
    admin: "Manager",
    role: "Restaurant Manager"
  },
  am: {
    dashboard: "ዳሽቦርድ",
    welcome: "እንኳን ደህና መጡ ወደ",
    search: "ፈልግ...",
    admin: "አስተዳዳሪ",
    role: "የሬስቶራንቱ ባለቤት"
  }
};

export const Navbar: React.FC = () => {
  // 1. Toos uga soo jiido State-ka Context-ka Global-ka ah
  const { darkMode, toggleTheme, language, setLanguage } = useApp();

  // Translations-ka Navbar-ka
  const t = navbarTranslations[language] || navbarTranslations.so;

  // DB State Variable-ada
  const [businessName, setBusinessName] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Dynamic Theme Colors oo ku dhisan darkMode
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

      // 1. Auth User
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) return;

      // 2. Soo aqri User-ka
      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("name, business_id, role_id")
        .eq("id", user.id)
        .maybeSingle();

      console.log("User Data Found:", userData);
      if (userError) console.error("User Error:", userError);

      if (userData) {
        setUserName(userData.name);

        // 3. Soo aqri Business Name adigoo isticmaalaya business_id
        if (userData.business_id) {
          const { data: businessData, error: businessError } = await supabase
            .from("businesses")
            .select("name")
            .eq("id", userData.business_id)
            .maybeSingle();

          console.log("Fetched Business Data:", businessData);
          if (businessError) console.error("Business Error:", businessError);

          if (businessData) {
            setBusinessName(businessData.name);
          }
        }

        // 4. Soo aqri Role Name adigoo isticmaalaya role_id
        if (userData.role_id) {
          const { data: roleData, error: roleError } = await supabase
            .from("roles")
            .select("name")
            .eq("id", userData.role_id)
            .maybeSingle();

          console.log("Fetched Role Data:", roleData);
          if (roleError) console.error("Role Error:", roleError);

          if (roleData) {
            setUserRole(roleData.name);
          }
        }
      }

      // 5. Notifications Count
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
      className="sticky top-0 z-40 h-18 px-6 py-3 flex items-center justify-between backdrop-blur-xl border-b transition-colors duration-150"
      style={{
        background: darkMode ? "rgba(17,24,39,.85)" : "rgba(255,255,255,.90)",
        borderColor: theme.border,
        color: theme.text
      }}
    >
      {/* Title & Business Name Dynamic */}
      <div>
        <h1 className="text-xl font-bold">{t.dashboard}</h1>
        <p className="text-xs mt-0.5" style={{ color: theme.muted }}>
          {t.welcome}{" "}
          <span className="font-semibold text-orange-500">
            {loading ? "..." : businessName || "MaamulX"}
          </span>
        </p>
      </div>

      {/* Tools Section */}
      <div className="flex items-center gap-4">
        
        {/* Language Selector */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl border transition-colors"
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
        >
          <Globe size={16} className="text-orange-500" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-transparent text-xs font-medium outline-none cursor-pointer"
            style={{ color: theme.text }}
          >
            <option value="en" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>English</option>
            <option value="so" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>Soomaali</option>
            <option value="am" className={darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}>አማርኛ</option>
          </select>
        </div>

        {/* Search Input */}
        <div className="relative hidden md:block">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder={t.search}
            className="w-60 pl-10 pr-3 py-2 rounded-xl outline-none text-xs transition-all focus:w-72 border"
            style={{
              background: theme.bgCard,
              borderColor: theme.border,
              color: theme.text,
            }}
          />
        </div>

        {/* Notifications Button */}
        <button
          className="relative w-10 h-10 rounded-xl border transition flex items-center justify-center hover:opacity-80"
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
        >
          <Bell size={18} />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {unreadNotifications}
            </span>
          )}
        </button>

        {/* Theme Toggle (Connected to Context) */}
        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-xl border transition flex items-center justify-center hover:opacity-80"
          style={{
            background: theme.bgCard,
            borderColor: theme.border,
          }}
        >
          {darkMode ? <Sun size={18} color="#F97316" /> : <Moon size={18} color="#F97316" />}
        </button>

      {/* User Profile Dynamic */}
          <div className="flex items-center gap-2.5 border-l pl-4" style={{ borderColor: theme.border }}>
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold">
                {loading ? "..." : userName || t.admin} {/* <--- Halkan ayaa magacaaga lagu soo bandhigayaa */}
              </p>
              <p className="text-[10px]" style={{ color: theme.muted }}>
                {loading ? "..." : userRole || t.role}
              </p>
            </div>

            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg cursor-pointer hover:scale-105 transition-transform"
              style={{
                background: "linear-gradient(135deg,#F97316,#EA580C)",
              }}
            >
              {userName ? userName.charAt(0).toUpperCase() : "A"}
            </div>
          </div>

      </div>
    </header>
  );
}; 