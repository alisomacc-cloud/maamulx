import { useMemo, useState } from "react";
import { Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  UtensilsCrossed,
  TableProperties,
  Users,
  Boxes,
  BarChart3,
  Settings,
} from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import { Navbar } from "../components/layout/Navbar";
import { useApp } from "../contexts/appContext";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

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
    dashboard: "Dashboard",
    orders: "POS Orders",
    menu: "Menu",
    tables: "Tables",
    staff: "Staff",
    inventory: "Inventory",
    reports: "Reports",
    settings: "Settings",
    welcome: "Welcome back to MaamulX Restaurant",
    search: "Search...",
    admin: "Admin",
    role: "Restaurant Owner",
    logout: "Logout",
  },
  so: {
    dashboard: "Golaha Hagaha",
    orders: "Dalabyada POS",
    menu: "Cuntooyinka",
    tables: "Miisaska",
    staff: "Shaqaalaha",
    inventory: "Bakhaarka",
    reports: "Warbixinta",
    settings: "Hagaajinta",
    welcome: "Ku soo dhowow MaamulX Restaurant",
    search: "Raadi...",
    admin: "Maamule",
    role: "Milkiilaha Maqaayadda",
    logout: "Ka bax",
  },
  am: {
    dashboard: "ዳሽቦርድ",
    orders: "የPOS ትዕዛዞች",
    menu: "ምግብ ዝርዝር",
    tables: "ሰንጠረዦች",
    staff: "ሰራተኞች",
    inventory: "ዕቃዎች",
    reports: "ሪፖርቶች",
    settings: "ማስተካከያዎች",
    welcome: "እንኳን ወደ ማሙልኤክስ ሬስቶራንት በደህና መጡ",
    search: "ፈልግ...",
    admin: "አስተዳዳሪ",
    role: "የሬስቶራንቱ ባለቤት",
    logout: "ውጣ",
  },
};

export default function RootLayout() {
  // 1. Kasoo jiid Global Context-ka
  const appContext = useApp();
  const navigate = useNavigate();

  // 2. Si uusan koodhku u jabin haddii collapsed uu Context-ka ka maqan yahay:
  const [localCollapsed, setLocalCollapsed] = useState(false);

  // Isticmaal kan Context-ka haddii uu joogo, haddii kalena isticmaal Local State-ka
  const collapsed = appContext?.collapsed !== undefined ? appContext.collapsed : localCollapsed;
  const setCollapsed = appContext?.setCollapsed || setLocalCollapsed;

  const darkMode = appContext?.darkMode ?? true;
  const setDarkMode = appContext?.setDarkMode;
  const language = appContext?.language || "en";
  const setLanguage = appContext?.setLanguage;

  const theme = darkMode ? colors.dark : colors.light;
  const t = translations[language as "en" | "so" | "am"] || translations.en;

  // Navigation Items
  const navItems = useMemo(
    () => [
      { name: t.dashboard, icon: LayoutDashboard, path: "/" },
      { name: t.orders, icon: ShoppingCart, path: "/orders" },
      { name: t.menu, icon: UtensilsCrossed, path: "/menu" },
      { name: t.tables, icon: TableProperties, path: "/tables" },
      { name: t.staff, icon: Users, path: "/staff" },
      { name: t.inventory, icon: Boxes, path: "/inventory" },
      { name: t.reports, icon: BarChart3, path: "/reports" },
      { name: t.settings, icon: Settings, path: "/settings" },
    ],
    [t]
  );

const handleLogout = async () => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    navigate("/login", { replace: true });

  } catch (err) {
    console.error("Logout Error:", err);
  }
};

  return (
    <div
      className="h-screen flex overflow-hidden font-sans transition-colors duration-300"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
    >
      {/* Sidebar Component with Active Toggle/Arrow */}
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
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar Component */}
        <Navbar
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          lang={language}
          setLang={setLanguage}
          t={t}
          theme={theme}
        />

        {/* Active Page View */}
        <main
          className="flex-1 overflow-auto p-6 transition-all duration-300"
          style={{
            backgroundColor: theme.bg,
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}