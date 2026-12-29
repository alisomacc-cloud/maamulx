
import { useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import { Navbar } from "../components/layout/Navbar";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";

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
    welcome: "Welcome back to MaamulX Admin",
    search: "Search...",
    admin: "Super Admin",
    role: "Platform Administrator",
    logout: "Logout",
  },
  so: {
    welcome: "Ku soo dhowow MaamulX Admin",
    search: "Raadi...",
    admin: "Maamule Guud",
    role: "Maamulaha Madasha",
    logout: "Ka bax",
  },
  am: {
    welcome: "እንኳን ወደ ማሙልኤክስ አድሚን በደህና መጡ",
    search: "ፈልግ...",
    admin: "ዋና አስተዳዳሪ",
    role: "የፕላትፎርም አስተዳዳሪ",
    logout: "ውጣ",
  },
};

export default function RootLayout() {
  const {
    darkMode,
    toggleTheme,
    language,
    setLanguage,
  } = useApp();

  const { signOut, profile } = useAuthStore();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);

  const theme = darkMode ? colors.dark : colors.light;

  const t =
    translations[language as "en" | "so" | "am"] ||
    translations.en;

  const isAgent =
    profile?.platform_role === "agent" ||
    profile?.is_agent === true;

  const handleLogout = async () => {
    try {
      await signOut();

      navigate(
        isAgent ? "/agent/login" : "/login",
        { replace: true }
      );
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div
      className="w-full h-[100dvh] min-w-0 flex overflow-hidden font-sans transition-colors duration-300"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
    >
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        darkMode={darkMode}
        theme={theme}
        logoutText={t.logout}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <Navbar
          darkMode={darkMode}
          toggleTheme={toggleTheme}
          language={language}
          setLanguage={setLanguage}
          t={{
            ...t,
            admin: isAgent ? "Agent" : t.admin,
            role: isAgent ? "MaamulX Partner" : t.role,
          }}
          theme={theme}
        />

        <main
          className="flex-1 min-h-0 min-w-0 overflow-x-hidden overflow-y-auto p-2 sm:p-3 md:p-5 lg:p-6 transition-all duration-300"
          style={{ backgroundColor: theme.bg }}
        >
          <div className="w-full min-w-0 max-w-[1800px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
