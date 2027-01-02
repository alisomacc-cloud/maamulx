import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Cpu,
  LogOut,
  MessageCircle,
  Bot,
  History,
  ClipboardList,
  Award,
  Wallet,
  ChartNoAxesCombined,
  IdCard,
  LayoutDashboard,
  User,
  TrendingDown,
  Scroll,
  Briefcase,
  Presentation,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  CalendarDays,
  Clock,
  Building2,
  Settings,
  Rocket,
  Menu,
  X,
  ShieldCheck,
  Headset,
  Bell,
  UserCheck,
} from "lucide-react";

import { useApp } from "../../contexts/appContext";
import { useAuthStore } from "../../lib/authStore";
import { supabase } from "../../lib/supabase";
import { getOfflineSchoolSettings } from "../../offline/offlineData";

// ============================================================
// LOGOS
// ============================================================

import blackLogo from "../../assets/blacklogo.png";
import whiteLogo from "../../assets/whitelogo.png";

// ============================================================
// TYPES
// ============================================================

export type ManagerCapability = "registrar" | "cashier";

export interface ManagerCapabilities {
  registrar: boolean;
  cashier: boolean;
}

export interface SubMenuItem {
  name: string;
  path: string;
  roles?: string[];
  managerCapabilities?: ManagerCapability[];
}

export interface NavItem {
  name: string;
  icon: React.ElementType<{ size?: number; className?: string }>;
  path?: string;
  subItems?: SubMenuItem[];
  roles?: string[];
  managerCapabilities?: ManagerCapability[];
  category?: string;
}

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;

  mobileOpen: boolean;
  setMobileOpen: (value: boolean) => void;

  navItems: NavItem[];

  darkMode: boolean;

  theme: {
    bg: string;
    border: string;
    muted: string;
  };

  onLogout: () => void;
  userProfile?: { name: string; role: string };
}

// ============================================================
// TRANSLATIONS
// ============================================================

const sidebarTranslations: Record<string, Record<string, string>> = {
  so: {
    dashboard: "Dashboard",
    students: "Ardayda",
    teachers: "Macallimiinta",
    classes: "Fasalada",
    courses: "Maaddooyinka",
    attendance: "Xaadirka",
    exams: "Imtixaannada",
    teacherExams: "Imtixaannada Macallinka",
    fees: "Biilasha & Lacagaha",
    expenses: "Kharashaadka",
    events: "Dhacdooyinka",
    schedule: "Jadwalka Guud",
    branches: "Laamaha",
    staffs: "Shaqaalaha",
    parents: "Waalidiinta",
    subscription: "Rukunka",
    notifications: "Ogeysiisyada",
    support: "Taageerada",
    settings: "Hagaajinta",
    schoolEnterprise: "School Enterprise",
    educationSuite: "Education Suite",
    logout: "Ka Bax",
    cashierDashboard: "Cashier Dashboard",
    teacherDashboard: "Teacher Dashboard",
    liveChat: "Wada-Sheekaysi Toos ah",

    catMain: "Guud ahaan",
    catPeople: "Dadka",
    catAcademics: "Waxbarashada",
    catFinance: "Maaliyadda",
    catAdministration: "Maamulka",
    catCommunication: "Isgaarsiinta",
    catSystem: "Nidaamka",

    reports: "Warbixinnada",
    admissions: "Diiwaangelinta",
    examResults: "Natiijooyinka Imtixaanka",
    financialReports: "Warbixinnada Maaliyadda",
    aiInsights: "Falanqaynta AI",
    rolesPermissions: "Doorarka & Ogolaanshaha",
    auditLogs: "Diiwaannada Hawlaha",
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
    expenses: "Expenses",
    events: "Events",
    schedule: "Schedule",
    branches: "Branches",
    staffs: "Staffs",
    parents: "Parents",
    subscription: "Subscription",
    notifications: "Notifications",
    support: "Support Center",
    settings: "Settings",
    schoolEnterprise: "School Enterprise",
    educationSuite: "Education Suite",
    logout: "Logout",
    cashierDashboard: "Cashier Dashboard",
    teacherDashboard: "Teacher Dashboard",

    catMain: "Main",
    catPeople: "People",
    catAcademics: "Academics",
    catFinance: "Finance",
    catAdministration: "Administration",
    catCommunication: "Communication",
    catSystem: "System",

    reports: "Reports",
    admissions: "Admissions",
    examResults: "Exam Results",
    financialReports: "Financial Reports",
    aiInsights: "AI Insights",
    rolesPermissions: "Roles & Permissions",
    auditLogs: "Audit Logs",
  },

  am: {
    dashboard: "ዳሽቦርድ",
    students: "ተማሪዎች",
    teachers: "መምህራን",
    classes: "ክፍሎች",
    courses: "ትምህርቶች",
    attendance: "ክትትል",
    exams: "ፈተናዎች",
    teacherExams: "የመምህራን ፈተናዎች",
    fees: "ክፍያዎች",
    expenses: "ወጪዎች",
    events: "ክስተቶች",
    schedule: "መርሐግብር",
    branches: "ቅርንጫፎች",
    staffs: "ሰራተኞች",
    reports: "ሪፖርቶች",
    parents: "ወላጆች",
    liveChat: "ቀጥታ ውይይት",
    subscription: "ሰብስክሪፕሽን",
    notifications: "ማሳወቂያዎች",
    support: "የድጋፍ ማዕከል",
    settings: "ማስተካከያዎች",
    schoolEnterprise: "የትምህርት ድርጅት",
    educationSuite: "Education Suite",
    logout: "ውጣ",
    cashierDashboard: "የገንዘብ ሰብሳቢ ዳሽቦርድ",
    teacherDashboard: "የመምህር ዳሽቦርድ",

    catMain: "ዋና",
    catPeople: "ሰዎች",
    catAcademics: "ትምህርት",
    catFinance: "ፋይናንስ",
    catAdministration: "አስተዳደር",
    catCommunication: "ግንኙነት",
    catSystem: "ስርዓት",

    admissions: "ምዝገባ",
    examResults: "የፈተና ውጤቶች",
    financialReports: "የፋይናንስ ሪፖርቶች",
    aiInsights: "AI Insights",
    rolesPermissions: "ሚናዎች እና ፈቃዶች",
    auditLogs: "የእንቅስቃሴ መዝገቦች",
  },
};

// ============================================================
// SCHOOL NAVIGATION
// ============================================================

export const schoolNavItems: NavItem[] = [
  // =========================================================
  // MAIN
  // =========================================================

  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/",
    roles: [
      "owner",
      "manager",
      "teacher",
      "cashier",
      "registrar",
    ],
    category: "main",
  },

  // =========================================================
  // PEOPLE
  // =========================================================

{
    name: "Students",
    icon: () => (
      <div className="flex items-center -space-x-1.5">
        <User size={13} className="opacity-70" />
        <User size={15} className="opacity-90 -ml-1" />
        <User size={14} className="opacity-100 -ml-1" />
      </div>
    ),
    path: "/students",
    roles: [
      "owner",
      "manager",
      "registrar",
      "cashier",
      "teacher",
    ],
    category: "people",
  },

  {
    name: "Teachers",
    icon: Briefcase,
    path: "/teachers",
    roles: ["owner", "manager"],
    category: "people",
  },

  {
    name: "Parents",
    icon: ShieldCheck,
    path: "/parents",
    roles: ["owner", "manager", "registrar"],
    category: "people",
  },

  {
    name: "Staffs",
    icon: UserCheck,
    path: "/staffs",
    roles: ["owner", "manager"],
    category: "people",
  },

  {
    name: "Admissions",
    icon: IdCard,
    path: "/admissions",
    roles: ["owner", "manager", "registrar"],
    category: "people",
  },

  // =========================================================
  // ACADEMICS
  // =========================================================

  {
    name: "Classes",
    icon: Presentation,
    path: "/classes",
    roles: ["owner", "manager", "registrar"],
    category: "academics",
  },

  {
    name: "Courses",
    icon: BookOpen,
    path: "/courses",
    roles: ["owner", "manager"],
    category: "academics",
  },

  {
    name: "Attendance",
    icon: ClipboardCheck,
    path: "/attendance",
    roles: ["owner", "manager", "teacher"],
    category: "academics",
  },

  {
    name: "Exams",
    icon: ClipboardList,
    path: "/exams",
    roles: ["owner", "manager", "teacher"],
    category: "academics",
  },


  {
    name: "Exam Results",
    icon: Award,
    path: "/exam-results",
    roles: ["owner", "manager", "teacher"],
    category: "academics",
  },

  // =========================================================
  // FINANCE
  // =========================================================

   {
    name: "Fees & Payments",
    icon: Wallet,
    path: "/fees",
    roles: ["owner", "cashier"],
    managerCapabilities: ["cashier"],
    category: "finance",
  },

  {
    name: "Expenses",
    icon: TrendingDown,
    path: "/expenses",
    roles: ["owner", "cashier"],
    managerCapabilities: ["cashier"],
    category: "finance",
  },

  {
    name: "Financial Reports",
    icon: ChartNoAxesCombined,
    path: "/financial",
    roles: ["owner", "cashier"],
    managerCapabilities: ["cashier"],
    category: "finance",
  },
    {
    name: "Subscription",
    icon: CreditCard,
    path: "/subscription",
    roles: ["owner"],
    category: "finance",
  },

  // =========================================================
  // ADMINISTRATION
  // =========================================================

  {
    name: "Events",
    icon: Clock,
    path: "/calendar",
    roles: ["owner", "manager", "teacher"],
    category: "administration",
  },

  {
    name: "Schedule",
    icon: CalendarDays,
    path: "/schedule",
    roles: ["owner", "manager"],
    category: "administration",
  },

  {
    name: "Branches",
    icon: Building2,
    path: "/branches",
    roles: ["owner"],
    category: "administration",
  },

// =========================================================
  // COMMUNICATION
  // =========================================================

  {
    name: "Notifications",
    icon: Bell,
    path: "/notifications",
    roles: [
      "owner",
      "manager",
      "teacher",
      "cashier",
      "registrar",
    ],
    category: "communication",
  },

  {
    name: "Support Center",
    icon: Headset,
    path: "/support",
    roles: [
      "owner",
      "manager",
      "teacher",
      "cashier",
      "registrar",
    ],
    category: "communication",
  },
  {
  name: "Live Chat",
  icon: MessageCircle,
  path: "/live-chat",
  roles: [
    "owner",
    "manager",
  ],
  category: "communication",
},

  // =========================================================
  // SYSTEM
  // =========================================================

  {
    name: "AI Insights",
    icon: Bot,
    path: "/ai-insights",
    roles: [
      "owner",
      "manager",
      "registrar",
      "cashier",
      "teacher",
    ],
    category: "system",
  },

  {
    name: "Reports",
    icon: History,
    path: "/reports",
    roles: ["owner", "manager"],
    category: "system",
  },

  {
    name: "Audit Logs",
    icon: Scroll,
    path: "/audit-logs",
    roles: ["owner"],
    category: "system",
  },

  {
    name: "Settings",
    icon: Settings,
    path: "/settings",
    roles: ["owner", "manager"],
    category: "system",
  },
];

// ============================================================
// TRANSLATION KEY MAP
// ============================================================

const navKeyMap: Record<string, string> = {
  Dashboard: "dashboard",
  Students: "students",
  Teachers: "teachers",
  Classes: "classes",
  "Live Chat": "liveChat",
  Courses: "courses",
  Attendance: "attendance",
  Exams: "exams",
  "Teacher Exams": "teacherExams",
  "Fees & Payments": "fees",
  Expenses: "expenses",
  Events: "events",
  Calendar: "events",
  Schedule: "schedule",
  Branches: "branches",
  Staffs: "staffs",
  Parents: "parents",
  Subscription: "subscription",
  Notifications: "notifications",
  "Support Center": "support",
  Settings: "settings",
  "Cashier Dashboard": "cashierDashboard",
  "Teacher Dashboard": "teacherDashboard",
  Admissions: "admissions",
  "Exam Results": "examResults",
  "Financial Reports": "financialReports",
  "AI Insights": "aiInsights",
  "Roles & Permissions": "rolesPermissions",
  "Audit Logs": "auditLogs",
};
// ============================================================
// CATEGORY CONFIG
// ============================================================
const categoryOrder = [
  { key: "main", labelKey: "catMain" },
  { key: "people", labelKey: "catPeople" },
  { key: "academics", labelKey: "catAcademics" },
  { key: "finance", labelKey: "catFinance" },
  { key: "administration", labelKey: "catAdministration" },
  { key: "communication", labelKey: "catCommunication" },
  { key: "system", labelKey: "catSystem" },
];

// ============================================================
// SIDEBAR
// ============================================================

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  navItems,
  darkMode,
  theme,
  onLogout,
}) => {
  const location = useLocation();

  const { language } = useApp();

  const { profile } = useAuthStore();
  const schoolId = profile?.school_id || profile?.business_id || "";
const [schoolBranding, setSchoolBranding] = useState({
  showSchoolLogo: false,
  showSchoolName: false,
  logoUrl: "",
  schoolName: "",
});

useEffect(() => {
  let active = true;

  const applyBranding = (value: any) => {
    if (!active) return;

    setSchoolBranding({
      showSchoolLogo: value?.showSchoolLogo === true,
      showSchoolName: value?.showSchoolName === true,
      logoUrl:
        typeof value?.logoUrl === "string"
          ? value.logoUrl
          : "",
      schoolName:
        typeof value?.schoolName === "string"
          ? value.schoolName
          : "",
    });
  };

  const loadBranding = async () => {
    if (!schoolId) {
      applyBranding(null);
      return;
    }

    try {
      const [settingsResult, schoolResult] = await Promise.all([
        supabase
          .from("school_settings")
          .select("logo_url, settings")
          .eq("school_id", schoolId)
          .maybeSingle(),

        supabase
          .from("schools")
          .select("school_name")
          .eq("id", schoolId)
          .maybeSingle(),
      ]);

      if (settingsResult.error) throw settingsResult.error;
      if (schoolResult.error) throw schoolResult.error;

      applyBranding({
        showSchoolLogo:
          settingsResult.data?.settings?.sidebar?.showSchoolLogo,
        showSchoolName:
          settingsResult.data?.settings?.sidebar?.showSchoolName,
        logoUrl: settingsResult.data?.logo_url,
        schoolName:
          schoolResult.data?.school_name ||
          profile?.school_name ||
          "",
      });
    } catch (error) {
      console.warn(
        "Sidebar school branding load failed; using offline settings.",
        error
      );

      try {
        const offlineSettings =
          await getOfflineSchoolSettings(schoolId);

        applyBranding({
          showSchoolLogo:
            offlineSettings?.settings?.sidebar?.showSchoolLogo,
          showSchoolName:
            offlineSettings?.settings?.sidebar?.showSchoolName,
          logoUrl: offlineSettings?.logo_url,
          schoolName: profile?.school_name || "",
        });
      } catch (offlineError) {
        console.warn(
          "Sidebar offline branding unavailable.",
          offlineError
        );

        applyBranding({
          schoolName: profile?.school_name || "",
        });
      }
    }
  };

  const handleBrandingUpdate = (event: Event) => {
    const customEvent = event as CustomEvent;
    applyBranding(customEvent.detail);
  };

  window.addEventListener(
    "school-sidebar-branding-updated",
    handleBrandingUpdate
  );

  void loadBranding();

  return () => {
    active = false;

    window.removeEventListener(
      "school-sidebar-branding-updated",
      handleBrandingUpdate
    );
  };
}, [schoolId, profile?.school_name]);

  const t =
    sidebarTranslations[language] ||
    sidebarTranslations.en;

  // ==========================================================
  // CURRENT ROLE
  // ==========================================================

  const currentRole = (() => {
    const role = profile?.roles?.name
      ?.trim()
      .toLowerCase();

    if (role === "school owner") {
      return "owner";
    }

    return role || null;
  })();

  // ==========================================================
  // MANAGER CAPABILITIES
  // ==========================================================

  const managerCapabilities: ManagerCapabilities = {
    registrar:
      profile?.manager_capabilities?.registrar ?? false,

    cashier:
      profile?.manager_capabilities?.cashier ?? false,
  };

  // ==========================================================
  // ROLE / PERMISSION CHECK
  // ==========================================================

  function canAccessNavItem(
    item: NavItem,
    role: string,
    capabilities: ManagerCapabilities
  ) {
    // Normal role access
    if (item.roles?.includes(role)) {
      return true;
    }

    // Manager temporary capabilities
    if (
      role === "manager" &&
      item.managerCapabilities
    ) {
      return item.managerCapabilities.some(
        (capability) =>
          capabilities[capability] === true
      );
    }

    return false;
  }

  // ==========================================================
  // FILTER NAVIGATION
  // ==========================================================

  const filteredNavItems = currentRole
    ? navItems.filter((item) =>
        canAccessNavItem(
          item,
          currentRole,
          managerCapabilities
        )
      )
    : [];

  // ==========================================================
  // SUBMENU STATE
  // ==========================================================

  const [openMenus, setOpenMenus] = useState<
    Record<string, boolean>
  >({});

  const toggleSubMenu = (name: string) => {
    if (collapsed) return;

    setOpenMenus((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  // ==========================================================
  // MOBILE CLOSE
  // ==========================================================

  const closeMobile = () => {
    if (mobileOpen) {
      setMobileOpen(false);
    }
  };

  // ==========================================================
  // COLORS
  // ==========================================================

  const sidebarBackground = darkMode
    ? "linear-gradient(180deg, #070B14 0%, #030712 100%)"
    : "linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)";

  const sidebarBorder = darkMode
    ? "rgba(59,130,246,0.15)"
    : "#E2E8F0";

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <>
      {/* ======================================================
          CUSTOM SCROLLBAR
      ====================================================== */}

      <style>
        {`
          .custom-sidebar-scroll::-webkit-scrollbar {
            width: 5px;
          }

          .custom-sidebar-scroll::-webkit-scrollbar-track {
            background: transparent;
          }

          .custom-sidebar-scroll::-webkit-scrollbar-thumb {
            background: rgba(59, 130, 246, 0.25);
            border-radius: 999px;
          }

          .custom-sidebar-scroll::-webkit-scrollbar-thumb:hover {
            background: rgba(59, 130, 246, 0.5);
          }

          .custom-sidebar-scroll {
            scrollbar-width: thin;
            scrollbar-color: rgba(59, 130, 246, 0.25) transparent;
          }
        `}
      </style>

      {/* ======================================================
          MOBILE MENU BUTTON
      ====================================================== */}

{/* ======================================================
    MOBILE MENU BUTTON
====================================================== */}

<div
  className={`
    md:hidden
    fixed
    top-3
    z-[120]
    transition-all
    duration-300
    ${
      mobileOpen
        ? "left-[18.75rem]"
        : "left-3"
    }
  `}
>
  <button
    type="button"
    onClick={() =>
      setMobileOpen(!mobileOpen)
    }
    aria-label={
      mobileOpen
        ? "Close sidebar"
        : "Open sidebar"
    }
    className={`
      w-11
      h-11
      flex
      items-center
      justify-center
      rounded-xl
      border
      shadow-xl
      backdrop-blur-xl
      transition-all
      duration-200
      active:scale-95

      ${
        darkMode
          ? `
            bg-slate-900/95
            text-white
            border-blue-500/30
            shadow-blue-500/20
          `
          : `
            bg-white/95
            text-slate-800
            border-slate-200
            shadow-slate-300/60
          `
      }
    `}
  >
    {mobileOpen ? (
      <X
        size={20}
        strokeWidth={2.5}
      />
    ) : (
      <Menu
        size={20}
        strokeWidth={2.5}
      />
    )}
  </button>
</div>
      {/* ======================================================
          MOBILE BACKDROP
      ====================================================== */}

      {mobileOpen && (
        <div
          className="
            fixed
            inset-0
            z-[60]
            bg-black/60
            backdrop-blur-sm
            md:hidden
          "
          onClick={closeMobile}
        />
      )}

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <aside
  className={`
    fixed
    md:static
    top-0
    left-0
    z-[65]
    h-[100vh]
    h-[100dvh]
    min-h-0
    flex
    flex-col
    shadow-2xl
    overflow-visible
    transition-all
    duration-300
    ease-in-out

    ${
      mobileOpen
        ? "translate-x-0"
        : "-translate-x-full md:translate-x-0"
    }

    ${collapsed ? "md:w-20" : "md:w-64"}

    w-72
  `}
  style={{
    background: sidebarBackground,
    borderRight: `1px solid ${sidebarBorder}`,
    height: "100dvh",
  }}
>
        {/* ====================================================
            HEADER
        ==================================================== */}

        <div
          className={`
            shrink-0
            pt-5
            pb-5
            border-b
            border-blue-500/10
            relative
            z-30
            ${
              collapsed
                ? "px-2"
                : "px-4"
            }
          `}
        >
          <div
            className={`
              flex
              items-center
              ${
                collapsed
                  ? "justify-center"
                  : "justify-between"
              }
            `}
          >
            {/* =================================================
                LOGO AREA
            ================================================= */}

            <div
              className={`
                flex
                items-center
                ${
                  collapsed
                    ? "justify-center w-full"
                    : "gap-3"
                }
              `}
            >
              {/* =================================================
                  MAAMULX LOGO
              ================================================= */}

              <div
                className={`
                  relative
                  w-11
                  h-11
                  shrink-0
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  overflow-visible
                  transition-all
                  duration-300
                  ${
                    darkMode
                      ? "shadow-[0_0_24px_rgba(14,165,233,0.50)]"
                      : "shadow-[0_0_20px_rgba(14,165,233,0.30)]"
                  }
                `}
              >
                {/* BLUE GLOW */}
                <div
                  className="
                    absolute
                    -inset-[1px]
                    rounded-xl
                    bg-gradient-to-br
                    from-[#0EA5E9]
                    via-[#38BDF8]
                    to-[#0284C7]
                    opacity-100
                  "
                />

                {/* LOGO SURFACE */}
                <div
                  className={`
                    absolute
                    inset-[1.5px]
                    rounded-[10px]
                    flex
                    items-center
                    justify-center
                    overflow-hidden
                    ${
                      darkMode
                        ? "bg-[#030712]"
                        : "bg-white"
                    }
                  `}
                >
                 <img
  src={
    schoolBranding.showSchoolLogo && schoolBranding.logoUrl
      ? schoolBranding.logoUrl
      : darkMode
        ? whiteLogo
        : blackLogo
  }
  alt={
    schoolBranding.showSchoolLogo
      ? "School logo"
      : "MaamulX School ERP"
  }
  draggable={false}
  className="
    w-full
    h-full
    object-contain
    scale-[1.1]
    select-none
    transition-all
    duration-300
  "
/>
                </div>

                {/* AMBIENT BLUE GLOW */}
                <div
                  className="
                    pointer-events-none
                    absolute
                    -inset-2
                    rounded-2xl
                    bg-[#0EA5E9]/15
                    blur-xl
                    -z-10
                  "
                />
              </div>

              {/* =================================================
                  BRAND
              ================================================= */}

              {!collapsed && (
  <div className="min-w-0">
    <h1
      className={`
        text-base
        font-black
        tracking-tight
        truncate
        ${
          darkMode
            ? "text-white"
            : "text-slate-900"
        }
      `}
      title={
        schoolBranding.showSchoolName &&
        schoolBranding.schoolName
          ? schoolBranding.schoolName
          : "MaamulX"
      }
    >
      {schoolBranding.showSchoolName &&
      schoolBranding.schoolName ? (
        schoolBranding.schoolName
      ) : (
        <>
          Maamul
          <span className="text-[#0EA5E9]">X</span>
        </>
      )}
    </h1>

    <p
      className="text-[10px] font-medium truncate"
      style={{ color: theme.muted }}
    >
      MaamulX School ERP
    </p>
  </div>
)}
            </div>
          </div>

          {/* ==================================================
              COLLAPSE / EXPAND ARROW

              - Always visible on desktop
              - Expanded = ChevronLeft
              - Collapsed = ChevronRight
              - Positioned outside sidebar edge
          ================================================== */}

          <button
            type="button"
            onClick={() =>
              setCollapsed(!collapsed)
            }
            aria-label={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            title={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            className={`
              hidden
              md:flex

              absolute
              -right-3
              top-6

              w-7
              h-7

              items-center
              justify-center

              rounded-full

              z-[100]

              border

              shadow-lg

              transition-all
              duration-200

              hover:scale-110
              active:scale-95

              ${
                darkMode
                  ? `
                    bg-slate-900
                    text-white
                    border-blue-500/30
                    shadow-blue-500/20
                    hover:bg-slate-800
                    hover:border-blue-500/50
                    hover:shadow-blue-500/30
                  `
                  : `
                    bg-white
                    text-slate-600
                    border-slate-200
                    shadow-slate-300/70
                    hover:bg-slate-50
                    hover:text-blue-600
                    hover:border-blue-300
                  `
              }
            `}
          >
            {collapsed ? (
              <ChevronRight
                size={15}
                strokeWidth={2.7}
              />
            ) : (
              <ChevronLeft
                size={15}
                strokeWidth={2.7}
              />
            )}
          </button>
        </div>

        {/* ====================================================
            NAVIGATION
        ==================================================== */}

        <nav
          className="
            custom-sidebar-scroll
            flex-1
            overflow-y-auto
            px-3
            py-4
            space-y-6
          "
        >
          {categoryOrder.map((cat) => {
            const itemsInCat =
              filteredNavItems.filter(
                (item) =>
                  (item.category || "main") ===
                  cat.key
              );

            if (itemsInCat.length === 0) {
              return null;
            }

            return (
              <div
                key={cat.key}
                className="space-y-1.5"
              >
                {/* CATEGORY TITLE */}

                {!collapsed && (
                  <div className="px-3 pt-1 pb-1">
                    <p
                      className="
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-wider
                      "
                      style={{
                        color: theme.muted,
                      }}
                    >
                      {t[cat.labelKey] ||
                        cat.key}
                    </p>
                  </div>
                )}

                {/* ITEMS */}

                {itemsInCat.map((item) => {
                  const Icon = item.icon;

                  const translationKey =
                    navKeyMap[item.name] ||
                    item.name.toLowerCase();

                  const localizedName =
                    t[translationKey] ||
                    item.name;

                  const hasSubItems =
                    Boolean(
                      item.subItems &&
                        item.subItems.length > 0
                    );

                  const isOpen =
                    Boolean(
                      openMenus[item.name]
                    );

                  const isChildActive =
                    hasSubItems &&
                    item.subItems!.some(
                      (sub) =>
                        location.pathname ===
                        sub.path
                    );

                  {/* =================================================
                      ITEM WITH SUBMENU
                  ================================================= */}

                  if (hasSubItems) {
                    return (
                      <div
                        key={item.name}
                        className="space-y-1"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            toggleSubMenu(
                              item.name
                            )
                          }
                          className={`
                            group
                            relative
                            w-full
                            flex
                            items-center
                            gap-3
                            rounded-xl
                            px-3
                            py-2.5
                            transition-all
                            duration-200

                            ${
                              isChildActive
                                ? darkMode
                                  ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                  : "bg-blue-500/10 text-blue-600 border border-blue-500/20"
                                : darkMode
                                ? "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            }

                            ${
                              collapsed
                                ? "justify-center"
                                : ""
                            }
                          `}
                        >
                          {/* ACTIVE BAR */}

                          {isChildActive && (
                            <span
                              className="
                                absolute
                                left-0
                                top-2
                                bottom-2
                                w-1
                                rounded-r-full
                                bg-gradient-to-b
                                from-blue-500
                                to-blue-700
                              "
                            />
                          )}

                          {/* ICON */}

                          <div
                            className={`
                              w-9
                              h-9
                              shrink-0
                              rounded-lg
                              flex
                              items-center
                              justify-center
                              transition-all

                              ${
                                isChildActive
                                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                                  : darkMode
                                  ? "bg-slate-800/50 text-slate-400 group-hover:bg-slate-800 group-hover:text-white"
                                  : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-900"
                              }
                            `}
                          >
                            <Icon size={18} />
                          </div>

                          {/* TEXT */}

                          {!collapsed && (
                            <>
                              <span
                                className="
                                  flex-1
                                  text-left
                                  text-sm
                                  font-medium
                                  truncate
                                "
                              >
                                {localizedName}
                              </span>

                              <ChevronDown
                                size={15}
                                className={`
                                  shrink-0
                                  transition-transform
                                  duration-200

                                  ${
                                    isOpen ||
                                    isChildActive
                                      ? "rotate-180 text-blue-500"
                                      : ""
                                  }
                                `}
                              />
                            </>
                          )}
                        </button>

                        {/* SUB ITEMS */}

                        {!collapsed &&
                          (isOpen ||
                            isChildActive) &&
                          item.subItems && (
                            <div
                              className="
                                ml-5
                                pl-7
                                pr-1
                                space-y-1
                                border-l
                                border-blue-500/10
                              "
                            >
                              {item.subItems.map(
                                (sub) => {
                                  const isSubActive =
                                    location.pathname ===
                                    sub.path;

                                  return (
                                    <NavLink
                                      key={sub.path}
                                      to={sub.path}
                                      onClick={
                                        closeMobile
                                      }
                                      className={`
                                        block
                                        rounded-lg
                                        px-3
                                        py-2
                                        text-xs
                                        font-medium
                                        transition-all

                                        ${
                                          isSubActive
                                            ? darkMode
                                              ? "bg-blue-500/10 text-blue-400 font-semibold"
                                              : "bg-blue-500/10 text-blue-600 font-semibold"
                                            : darkMode
                                            ? "text-slate-500 hover:bg-slate-800/40 hover:text-white"
                                            : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                        }
                                      `}
                                    >
                                      <span className="mr-2">
                                        {isSubActive
                                          ? "●"
                                          : "•"}
                                      </span>

                                      {sub.name}
                                    </NavLink>
                                  );
                                }
                              )}
                            </div>
                          )}
                      </div>
                    );
                  }

                  {/* =================================================
                      NORMAL NAV ITEM
                  ================================================= */}

                  return (
                    <NavLink
                      key={
                        item.path ||
                        item.name
                      }
                      to={
                        item.path || "#"
                      }
                      end={
                        item.path === "/"
                      }
                      onClick={
                        closeMobile
                      }
                      className={({
                        isActive,
                      }) => `
                        group
                        relative
                        flex
                        items-center
                        gap-3
                        rounded-xl
                        px-3
                        py-2.5
                        transition-all
                        duration-200

                        ${
                          isActive
                            ? darkMode
                              ? "bg-blue-500/10 border border-blue-500/20 text-blue-400"
                              : "bg-blue-500/10 border border-blue-500/20 text-blue-600 shadow-sm"
                            : darkMode
                            ? "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }

                        ${
                          collapsed
                            ? "justify-center"
                            : ""
                        }
                      `}
                    >
                      {({
                        isActive,
                      }) => (
                        <>
                          {/* ACTIVE BAR */}

                          {isActive && (
                            <span
                              className="
                                absolute
                                left-0
                                top-2
                                bottom-2
                                w-1
                                rounded-r-full
                                bg-gradient-to-b
                                from-blue-500
                                to-blue-700
                              "
                            />
                          )}

                          {/* ICON */}

                          <div
                            className={`
                              w-9
                              h-9
                              shrink-0
                              rounded-lg
                              flex
                              items-center
                              justify-center
                              transition-all
                              duration-200

                              ${
                                isActive
                                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                                  : darkMode
                                  ? "bg-slate-800/50 text-slate-400 group-hover:bg-slate-800 group-hover:text-white"
                                  : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-900"
                              }
                            `}
                          >
                            <Icon size={18} />
                          </div>

                          {/* LABEL */}

                          {!collapsed && (
                            <>
                              <span
                                className="
                                  flex-1
                                  text-sm
                                  font-medium
                                  truncate
                                "
                              >
                                {localizedName}
                              </span>

                              {/* ACTIVE CPU */}

                              {isActive && (
                                <Cpu
                                  size={14}
                                  className="
                                    shrink-0
                                    text-blue-500
                                  "
                                />
                              )}
                            </>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <div
          className="
            shrink-0
            p-3
            space-y-2
            border-t
            border-blue-500/10
          "
        >
          {/* ==================================================
              SCHOOL ENTERPRISE CARD
          ================================================== */}

          {!collapsed && (
            <div
              className="
                rounded-2xl
                p-3
                transition-all
              "
              style={{
                background: darkMode
                  ? "#0B1120"
                  : "#FFFFFF",

                border: `1px solid ${theme.border}`,
              }}
            >
              <div className="flex items-center gap-2.5">
                {/* ROCKET */}

                <div
                  className="
                    w-9
                    h-9
                    shrink-0
                    rounded-lg
                    flex
                    items-center
                    justify-center
                    text-white
                    shadow-lg
                    shadow-blue-500/20
                  "
                  style={{
                    background:
                      "linear-gradient(135deg,#2563EB,#1D4ED8)",
                  }}
                >
                  <Rocket size={16} />
                </div>

                {/* TEXT */}

                <div className="min-w-0">
                  <p
                    className={`
                      text-xs
                      font-semibold
                      truncate

                      ${
                        darkMode
                          ? "text-white"
                          : "text-slate-900"
                      }
                    `}
                  >
                    {t.schoolEnterprise}
                  </p>

                  <p
                    className="
                      text-[10px]
                      truncate
                    "
                    style={{
                      color: theme.muted,
                    }}
                  >
                    {t.educationSuite}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================
              LOGOUT
          ================================================== */}

          <button
            type="button"
            onClick={() => {
              closeMobile();
              onLogout();
            }}
            className="
              group
              w-full
              flex
              items-center
              gap-3
              rounded-xl
              px-3
              py-2.5
              text-sm
              font-medium
              text-red-500
              transition-all
              hover:bg-red-500/10
              active:scale-[0.98]
              cursor-pointer
            "
          >
            <div
              className="
                w-9
                h-9
                shrink-0
                rounded-lg
                flex
                items-center
                justify-center
                bg-red-500/10
                transition-all
                group-hover:bg-red-500/15
              "
            >
              <LogOut size={18} />
            </div>

            {!collapsed && (
              <span>{t.logout}</span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;