import { useState } from "react";

import { Sidebar, adminNavItems } from "../components/layout/Sidebar";
import { Navbar } from "../components/layout/Navbar";
import { useApp } from "../contexts/appContext";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Outlet } from "react-router-dom";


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
  const { darkMode, toggleTheme, language, setLanguage } = useApp();

  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);

  const theme = darkMode ? colors.dark : colors.light;
  const t = translations[language as "en" | "so" | "am"] || translations.en;

  const navItems = adminNavItems;

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout Error:", err);
    }
  };

   console.log("RootLayout Rendered");

  return (
    
    <div
      className="w-screen h-screen flex overflow-hidden font-sans transition-colors duration-300"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
    >
      {/* Sidebar Component */}
    {/* Sidebar Component */}
<Sidebar
  collapsed={collapsed}
  setCollapsed={setCollapsed}
  navItems={navItems}
  darkMode={darkMode}
  theme={theme}
  logoutText={t.logout}
  onLogout={handleLogout}
/>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
   {/* Navbar Component */}
<Navbar
  darkMode={darkMode}
  toggleTheme={toggleTheme}
  language={language}
  setLanguage={setLanguage}
  t={t}
  theme={theme}
/>
        <main
          className="flex-1 overflow-auto p-6 transition-all duration-300"
          style={{ backgroundColor: theme.bg }}
        >
          <Outlet />
        </main>
      </div>
    </div>
       
);
}